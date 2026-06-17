import { BleManager } from 'react-native-ble-plx';
import { OBD_PIDS, SUV_DEFAULTS } from '../constants';
import useStore from '../store';

const ELM327_SERVICE = '0000fff0-0000-1000-8000-00805f9b34fb';
const ELM327_WRITE   = '0000fff2-0000-1000-8000-00805f9b34fb';
const ELM327_NOTIFY  = '0000fff1-0000-1000-8000-00805f9b34fb';

class OBDService {
  constructor() {
    this.manager = new BleManager();
    this.device = null;
    this.writeChar = null;
    this.pollInterval = null;
    this.initialized = false;
    this.consumptionHistory = [];
  }

  async initialize() {
    return new Promise((resolve) => {
      const sub = this.manager.onStateChange((state) => {
        if (state === 'PoweredOn') {
          sub.remove();
          this.initialized = true;
          resolve(true);
        }
      }, true);
    });
  }

  async scan(onFound) {
    if (!this.initialized) await this.initialize();
    this.manager.startDeviceScan(null, null, (error, device) => {
      if (error) { console.warn('BLE scan error:', error); return; }
      if (device?.name?.includes('OBD') ||
          device?.name?.includes('ELM') ||
          device?.name?.includes('OBDII') ||
          device?.name?.includes('Vlink')) {
        this.manager.stopDeviceScan();
        onFound(device);
      }
    });
    // Stop scan after 15s
    setTimeout(() => this.manager.stopDeviceScan(), 15000);
  }

  async connect(device) {
    try {
      const connected = await device.connect();
      await connected.discoverAllServicesAndCharacteristics();
      this.device = connected;

      // Init ELM327
      await this.sendCommand('ATZ');
      await this.delay(1000);
      await this.sendCommand('ATE0'); // echo off
      await this.sendCommand('ATL0'); // linefeeds off
      await this.sendCommand('ATS0'); // spaces off
      await this.sendCommand('ATSP0'); // auto protocol

      useStore.getState().setOBDConnected(true, {
        id: device.id,
        name: device.name || 'OBD Adapter',
      });

      this.startPolling();
      return true;
    } catch (e) {
      console.error('OBD connect error:', e);
      return false;
    }
  }

  async sendCommand(cmd) {
    if (!this.device || !this.writeChar) return null;
    try {
      const encoded = btoa(cmd + '\r');
      await this.device.writeCharacteristicWithResponseForService(
        ELM327_SERVICE, ELM327_WRITE, encoded
      );
      await this.delay(200);
    } catch (e) {
      console.warn('OBD write error:', e);
    }
  }

  async queryPID(pid) {
    try {
      await this.sendCommand(pid);
      await this.delay(200);
      // In production, read the response characteristic
      // Returning mock for scaffold
      return this.getMockValue(pid);
    } catch (e) {
      return null;
    }
  }

  getMockValue(pid) {
    // MOCK VALUES — replaced by real BLE reads in production
    switch (pid) {
      case OBD_PIDS.FUEL_LEVEL:    return Math.random() * 40 + 40; // 40–80%
      case OBD_PIDS.VEHICLE_SPEED: return useStore.getState().speed;
      case OBD_PIDS.ENGINE_RPM:    return Math.random() * 2000 + 800;
      case OBD_PIDS.COOLANT_TEMP:  return 90;
      case OBD_PIDS.THROTTLE:      return Math.random() * 30 + 10;
      case OBD_PIDS.FUEL_FLOW:     return Math.random() * 5 + 3; // L/hr
      case OBD_PIDS.AMBIENT_TEMP:  return 38; // UAE summer
      default: return null;
    }
  }

  startPolling() {
    this.pollInterval = setInterval(async () => {
      await this.poll();
    }, 2000);
  }

  async poll() {
    const fuelPct = await this.queryPID(OBD_PIDS.FUEL_LEVEL);
    const rpm     = await this.queryPID(OBD_PIDS.ENGINE_RPM);
    const throttle = await this.queryPID(OBD_PIDS.THROTTLE);
    const fuelFlow = await this.queryPID(OBD_PIDS.FUEL_FLOW);

    if (fuelPct !== null) {
      const tankSize = useStore.getState().tankSizeLiters || SUV_DEFAULTS.tankSizeLiters;
      const fuelLiters = (fuelPct / 100) * tankSize;
      const speed = useStore.getState().speed;

      // Consumption: instantaneous from fuel flow + speed
      const consumption = speed > 5 && fuelFlow > 0
        ? speed / fuelFlow  // km/L
        : SUV_DEFAULTS.avgConsumptionCity;

      this.consumptionHistory.push(consumption);
      if (this.consumptionHistory.length > 20) this.consumptionHistory.shift();

      const avgConsumption = this.consumptionHistory.reduce((a, b) => a + b, 0) / this.consumptionHistory.length;
      const rangeKm = Math.round(fuelLiters * avgConsumption);

      useStore.getState().setFuelData({
        fuelPercent: Math.round(fuelPct),
        fuelLiters: Math.round(fuelLiters * 10) / 10,
        rangeKm,
        engineRpm: Math.round(rpm || 0),
        throttlePos: Math.round(throttle || 0),
        fuelFlowRate: Math.round((fuelFlow || 0) * 10) / 10,
      });
    }
  }

  disconnect() {
    if (this.pollInterval) clearInterval(this.pollInterval);
    if (this.device) this.device.cancelConnection();
    this.device = null;
    useStore.getState().setOBDConnected(false);
  }

  delay(ms) {
    return new Promise(r => setTimeout(r, ms));
  }
}

export default new OBDService();
