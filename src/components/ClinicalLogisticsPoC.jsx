import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, Thermometer, Package, AlertTriangle, CheckCircle, Clock, Truck, 
  Building2, Users, Activity, Shield, Bell, Settings, Download, Upload,
  Eye, EyeOff, Play, Pause, RotateCcw, Filter, Search, ChevronDown,
  Zap, Wifi, WifiOff, Battery, Signal, Globe, Phone, Mail, FileText,
  BarChart3, TrendingUp, AlertCircle, CheckCircle2, XCircle, Timer,
  Map, Route, Navigation, Compass, Mountain, Plane, Ship, Home, Calendar
} from 'lucide-react';


const ClinicalLogisticsPoC = () => {
  const [shipments, setShipments] = useState([]);
  const [activeShipment, setActiveShipment] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const [isSimulationPaused, setIsSimulationPaused] = useState(false);
  const [alertsFilter, setAlertsFilter] = useState('all');
  const [showMap, setShowMap] = useState(true);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [connectedDevices, setConnectedDevices] = useState(0);
  const [networkStatus, setNetworkStatus] = useState('online');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStakeholder, setSelectedStakeholder] = useState('all');
  const [temperatureUnit, setTemperatureUnit] = useState('C');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const simulationRefs = useRef({});
  const [customShipmentForm, setCustomShipmentForm] = useState({
    product: '',
    quantity: '',
    origin: '',
    destination: '',
    minTemp: '',
    maxTemp: '',
    manufacturer: '',
    priority: 'medium'
  });
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Smart Contract simulation
  const createShipment = (shipmentData) => {
    const shipment = {
      id: `${shipmentData.manufacturer?.substring(0,3).toUpperCase().replace(/[^A-Z]/g, '') || 'PFZ'}-${Date.now().toString().slice(-6)}`,
      ...shipmentData,
      status: 'Created',
      createdAt: new Date(),
      temperatureHistory: [],
      locationHistory: [],
      custodyHistory: [
        { 
          from: null, 
          to: shipmentData.manufacturer, 
          timestamp: new Date(), 
          location: shipmentData.origin,
          transport: 'warehouse'
        }
      ],
      alerts: [],
      iotDevices: {
        temperatureSensor: { id: `TEMP-${Date.now()}`, status: 'active', battery: 85 + Math.random() * 10 },
        gpsSensor: { id: `GPS-${Date.now()}`, status: 'active', battery: 90 + Math.random() * 10 },
        humiditySensor: { id: `HUM-${Date.now()}`, status: 'active', battery: 75 + Math.random() * 15 }
      },
      compliance: {
        gdpr: true,
        fda: true,
        gmp: true,
        coldChain: true
      },
      stakeholders: ['manufacturer', 'logistics', 'customs', 'hospital'],
      priority: shipmentData.priority || 'medium',
      estimatedDelivery: new Date(Date.now() + (Math.random() * 3 + 2) * 24 * 60 * 60 * 1000),
      lastUpdated: new Date()
    };
    
    setShipments(prev => [...prev, shipment]);
    setConnectedDevices(prev => prev + 3);
    
    const alert = {
      type: 'info',
      message: `Shipment ${shipment.id} created successfully with IoT sensors activated`,
      shipmentId: shipment.id,
      timestamp: new Date(),
      stakeholder: 'system',
      severity: 'INFO'
    };
    
    setAlerts(prev => [alert, ...prev]);
    
    console.log('Shipment created:', shipment);
    return shipment;
  };

  const updateShipmentStatus = (shipmentId, status) => {
    setShipments(prev => prev.map(s => 
      s.id === shipmentId ? { ...s, status, lastUpdated: new Date() } : s
    ));
  };

  const addTemperatureReading = (shipmentId, reading) => {
    setShipments(prev => prev.map(s => {
      if (s.id === shipmentId) {
        const updatedShipment = {
          ...s,
          temperatureHistory: [...s.temperatureHistory, reading],
          lastUpdated: new Date()
        };
        
        // Enhanced breach detection
        const isBreached = reading.temperature < s.tempRange.min || reading.temperature > s.tempRange.max;
        
        if (isBreached) {
          const severityLevel = Math.abs(reading.temperature - (s.tempRange.min + s.tempRange.max) / 2);
          const severity = severityLevel > 8 ? 'CRITICAL' : severityLevel > 4 ? 'HIGH' : 'MEDIUM';
          
          const alert = {
            type: 'danger',
            message: `🌡️ Temperature breach: ${reading.temperature}°C (Safe range: ${s.tempRange.min}-${s.tempRange.max}°C)`,
            shipmentId,
            timestamp: reading.timestamp,
            severity,
            stakeholder: 'iot',
            location: reading.location
          };
          
          updatedShipment.alerts.push(alert);
          setAlerts(prev => [alert, ...prev]);
          
          if (severity === 'CRITICAL' && updatedShipment.status !== 'Compromised') {
            updatedShipment.status = 'Compromised';
          }
        }
        
        return updatedShipment;
      }
      return s;
    }));
  };

  const addLocationUpdate = (shipmentId, location) => {
    setShipments(prev => prev.map(s => 
      s.id === shipmentId ? {
        ...s,
        locationHistory: [...s.locationHistory, location],
        currentLocation: location.city,
        lastUpdated: new Date()
      } : s
    ));
  };

  const addCustodyChange = (shipmentId, custodyChange) => {
    setShipments(prev => prev.map(s => 
      s.id === shipmentId ? {
        ...s,
        custodyHistory: [...s.custodyHistory, custodyChange],
        lastUpdated: new Date()
      } : s
    ));
    
    const alert = {
      type: 'info',
      message: `📦 Custody transferred: ${custodyChange.from} → ${custodyChange.to} at ${custodyChange.location}`,
      shipmentId,
      timestamp: custodyChange.timestamp,
      stakeholder: 'logistics',
      location: custodyChange.location,
      severity: 'INFO'
    };
    
    setAlerts(prev => [alert, ...prev]);
  };

  // Enhanced IoT Simulation
  const startIoTSimulation = (shipmentId) => {
    console.log('Starting IoT simulation for:', shipmentId);
    
    const shipment = shipments.find(s => s.id === shipmentId);
    if (!shipment) {
      console.log('Shipment not found:', shipmentId);
      return;
    }

    updateShipmentStatus(shipmentId, 'InTransit');
    
    // Detailed journey with realistic stops
    const journey = [
      { 
        city: 'Berlin, Germany', 
        lat: 52.5200, 
        lon: 13.4050, 
        time: 0, 
        transport: 'truck', 
        risk: 'low',
        description: 'Departure from manufacturing facility'
      },
      { 
        city: 'Frankfurt Airport, Germany', 
        lat: 50.1109, 
        lon: 8.6821, 
        time: 4, 
        transport: 'plane', 
        risk: 'medium',
        description: 'Air cargo hub transfer'
      },
      { 
        city: 'Dubai Airport, UAE', 
        lat: 25.2048, 
        lon: 55.2708, 
        time: 10, 
        transport: 'plane', 
        risk: 'medium',
        description: 'International transit hub'
      },
      { 
        city: 'Mumbai Airport, India', 
        lat: 19.0760, 
        lon: 72.8777, 
        time: 14, 
        transport: 'truck', 
        risk: 'high',
        description: 'Customs clearance and local transport'
      },
      { 
        city: 'Apollo Hospital Mumbai, India', 
        lat: 19.0850, 
        lon: 72.8900, 
        time: 16, 
        transport: 'delivery', 
        risk: 'low',
        description: 'Final delivery to healthcare facility'
      }
    ];
    
    let currentStep = 0;
    const baseTemp = (shipment.tempRange.min + shipment.tempRange.max) / 2;
    
    const simulate = () => {
      if (isSimulationPaused) {
        simulationRefs.current[shipmentId] = setTimeout(simulate, 1000);
        return;
      }
      
      if (currentStep < journey.length) {
        const location = journey[currentStep];
        const timestamp = new Date();
        
        console.log(`Step ${currentStep + 1}: Arriving at ${location.city}`);
        
        // Add location update
        addLocationUpdate(shipmentId, {
          ...location,
          timestamp
        });
        
        // Realistic temperature simulation
        let tempVariation = (Math.random() - 0.5) * 1.5;
        
        // Environmental and transport factors
        if (location.transport === 'plane') tempVariation *= 0.7; // Better controlled
        if (location.risk === 'high') tempVariation *= 1.8; // More unstable
        if (location.city.includes('Dubai')) tempVariation += 0.5; // Hotter climate
        if (location.city.includes('Mumbai')) tempVariation += 0.3; // Tropical climate
        
        const temperature = baseTemp + tempVariation;
        
        // Simulate realistic breach scenarios (higher chance in high-risk areas)
        const shouldBreach = Math.random() < (location.risk === 'high' ? 0.25 : location.risk === 'medium' ? 0.1 : 0.05);
        const finalTemp = shouldBreach ? 
          (Math.random() > 0.6 ? 12 + Math.random() * 5 : -2 - Math.random() * 3) : 
          temperature;
        
        addTemperatureReading(shipmentId, {
          temperature: Math.round(finalTemp * 10) / 10,
          humidity: Math.round((40 + Math.random() * 25) * 10) / 10,
          timestamp,
          sensorId: shipment.iotDevices.temperatureSensor.id,
          location: location.city,
          transport: location.transport
        });
        
        // Simulate custody changes
        if (currentStep > 0) {
          const custodyProviders = [
            'DHL Germany Logistics Hub',
            'Lufthansa Cargo Services',
            'Emirates SkyCargo Division',
            'Mumbai Customs Authority',
            'Apollo Hospital Receiving'
          ];
          
          addCustodyChange(shipmentId, {
            from: currentStep === 1 ? shipment.manufacturer : custodyProviders[currentStep - 2],
            to: custodyProviders[currentStep - 1],
            timestamp,
            location: location.city,
            transport: location.transport,
            description: location.description
          });
        }
        
        // Update IoT device battery levels
        setShipments(prev => prev.map(s => {
          if (s.id === shipmentId) {
            return {
              ...s,
              iotDevices: {
                temperatureSensor: { 
                  ...s.iotDevices.temperatureSensor, 
                  battery: Math.max(20, s.iotDevices.temperatureSensor.battery - Math.random() * 2) 
                },
                gpsSensor: { 
                  ...s.iotDevices.gpsSensor, 
                  battery: Math.max(20, s.iotDevices.gpsSensor.battery - Math.random() * 1.5) 
                },
                humiditySensor: { 
                  ...s.iotDevices.humiditySensor, 
                  battery: Math.max(20, s.iotDevices.humiditySensor.battery - Math.random() * 1.8) 
                }
              }
            };
          }
          return s;
        }));
        
        currentStep++;
        
        if (currentStep < journey.length) {
          simulationRefs.current[shipmentId] = setTimeout(simulate, 3000 / simulationSpeed);
        } else {
          // Final delivery
          setTimeout(() => {
            const hasCompromises = shipment.alerts?.some(a => a.severity === 'CRITICAL') || false;
            const finalStatus = hasCompromises ? 'Compromised' : 'Delivered';
            updateShipmentStatus(shipmentId, finalStatus);
            
            const finalAlert = {
              type: finalStatus === 'Delivered' ? 'success' : 'warning',
              message: `🏁 Shipment ${shipmentId} ${finalStatus.toLowerCase()} - Compliance: ${finalStatus === 'Delivered' ? 'PASSED ✅' : 'FAILED ❌'}`,
              shipmentId,
              timestamp: new Date(),
              stakeholder: 'system',
              severity: finalStatus === 'Delivered' ? 'SUCCESS' : 'WARNING'
            };
            
            setAlerts(prev => [finalAlert, ...prev]);
            delete simulationRefs.current[shipmentId];
          }, 2000);
        }
      }
    };
    
    // Start simulation
    simulate();
  };

  // Create sample shipments
  const createSampleShipment = () => {
    const sampleShipments = [
      {
        product: 'mRNA COVID-19 Vaccine (BNT162b2)',
        quantity: 1000,
        manufacturer: 'Pfizer-BioNTech Berlin',
        origin: 'Berlin, Germany',
        destination: 'Apollo Hospital Mumbai',
        tempRange: { min: 2, max: 8 },
        priority: 'high'
      },
      {
        product: 'Cancer Immunotherapy (CAR-T)',
        quantity: 50,
        manufacturer: 'Novartis Basel',
        origin: 'Basel, Switzerland',
        destination: 'Tata Memorial Hospital Mumbai',
        tempRange: { min: -80, max: -60 },
        priority: 'critical'
      },
      {
        product: 'Insulin Glargine Pens',
        quantity: 2000,
        manufacturer: 'Sanofi Paris',
        origin: 'Paris, France',
        destination: 'Fortis Hospital Delhi',
        tempRange: { min: 2, max: 8 },
        priority: 'medium'
      },
      {
        product: 'Monoclonal Antibodies',
        quantity: 500,
        manufacturer: 'Roche Switzerland',
        origin: 'Basel, Switzerland',
        destination: 'AIIMS New Delhi',
        tempRange: { min: 2, max: 8 },
        priority: 'high'
      }
    ];
    
    const randomSample = sampleShipments[Math.floor(Math.random() * sampleShipments.length)];
    console.log('Creating sample shipment:', randomSample);
    
    const shipment = createShipment(randomSample);
    setActiveShipment(shipment);
    
    // Start IoT simulation with a delay
    setTimeout(() => {
      console.log('Starting simulation for shipment:', shipment.id);
      startIoTSimulation(shipment.id);
    }, 1500);
  };

  const createCustomShipment = () => {
    if (!customShipmentForm.product || !customShipmentForm.origin || !customShipmentForm.destination) {
      alert('Please fill all required fields (Product, Origin, Destination)');
      return;
    }
    
    const shipment = createShipment({
      product: customShipmentForm.product,
      quantity: parseInt(customShipmentForm.quantity) || 1000,
      manufacturer: customShipmentForm.manufacturer || 'Custom Manufacturer',
      origin: customShipmentForm.origin,
      destination: customShipmentForm.destination,
      tempRange: { 
        min: parseInt(customShipmentForm.minTemp) || 2, 
        max: parseInt(customShipmentForm.maxTemp) || 8 
      },
      priority: customShipmentForm.priority
    });
    
    setActiveShipment(shipment);
    setShowCustomForm(false);
    setCustomShipmentForm({
      product: '', quantity: '', origin: '', destination: '',
      minTemp: '', maxTemp: '', manufacturer: '', priority: 'medium'
    });
    
    setTimeout(() => startIoTSimulation(shipment.id), 1500);
  };

  const pauseAllSimulations = () => {
    setIsSimulationPaused(!isSimulationPaused);
  };

  const clearAllAlerts = () => {
    setAlerts([]);
  };

  // Update current time
  useEffect(() => {
    if (!autoRefresh) return;
    
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    
    return () => clearInterval(timer);
  }, [autoRefresh]);

  // Cleanup simulation refs on unmount
  useEffect(() => {
    return () => {
      Object.values(simulationRefs.current).forEach(ref => {
        if (ref) clearTimeout(ref);
      });
    };
  }, []);

  // Helper functions
  const getStatusColor = (status) => {
    switch (status) {
      case 'Created': return 'bg-blue-100 text-blue-800';
      case 'InTransit': return 'bg-yellow-100 text-yellow-800';
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Compromised': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'danger': return 'bg-red-50 border-red-200 text-red-800';
      case 'warning': return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'success': return 'bg-green-50 border-green-200 text-green-800';
      default: return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const convertTemperature = (temp) => {
    if (temperatureUnit === 'F') {
      return Math.round((temp * 9/5 + 32) * 10) / 10;
    }
    return temp;
  };

  // Filtered data
  const filteredAlerts = alerts.filter(alert => {
    if (alertsFilter === 'all') return true;
    return alert.type === alertsFilter;
  });

  const filteredShipments = shipments.filter(shipment => {
    const matchesSearch = shipment.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         shipment.product.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         shipment.destination.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStakeholder = selectedStakeholder === 'all' || 
                              shipment.stakeholders.includes(selectedStakeholder);
    
    return matchesSearch && matchesStakeholder;
  });

  // Analytics calculations
  const analytics = {
    totalShipments: shipments.length,
    inTransit: shipments.filter(s => s.status === 'InTransit').length,
    delivered: shipments.filter(s => s.status === 'Delivered').length,
    compromised: shipments.filter(s => s.status === 'Compromised').length,
    criticalAlerts: alerts.filter(a => a.severity === 'CRITICAL').length,
    totalAlerts: alerts.length,
    complianceRate: shipments.length > 0 ? 
      Math.round((shipments.filter(s => s.status === 'Delivered').length / shipments.length) * 100) : 100
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Enhanced Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Package className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">KitChain Clinical Logistics</h1>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Wifi className="h-4 w-4 text-green-500" />
                    <span className="text-green-500">BLOCKCHAIN CONNECTED</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Activity className="h-4 w-4" />
                    <span>{connectedDevices} IoT devices active</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Shield className="h-4 w-4 text-blue-500" />
                    <span>Hyperledger Fabric v2.5</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Simulation Controls */}
              <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-2">
                <button
                  onClick={pauseAllSimulations}
                  className={`p-2 rounded ${isSimulationPaused ? 'bg-green-500 text-white' : 'bg-yellow-500 text-white'}`}
                  title={isSimulationPaused ? 'Resume All' : 'Pause All'}
                >
                  {isSimulationPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                </button>
                
                <select 
                  value={simulationSpeed} 
                  onChange={(e) => setSimulationSpeed(parseFloat(e.target.value))}
                  className="text-sm border rounded px-2 py-1 bg-white"
                >
                  <option value={0.5}>0.5x Speed</option>
                  <option value={1}>1x Speed</option>
                  <option value={2}>2x Speed</option>
                  <option value={5}>5x Speed</option>
                </select>
              </div>
              
              <div className="text-sm text-gray-500 bg-gray-100 px-3 py-2 rounded-lg">
                <Clock className="h-4 w-4 inline mr-1" />
                {currentTime.toLocaleString()}
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowCustomForm(true)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                >
                  <Upload className="h-4 w-4" />
                  <span>Create Custom</span>
                </button>
                <button
                  onClick={createSampleShipment}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                  <Zap className="h-4 w-4" />
                  <span>Demo Shipment</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Control Panel */}
      <div className="bg-white border-b px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Search className="h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search shipments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="text-sm border rounded-lg px-3 py-2 w-48 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <select
              value={selectedStakeholder}
              onChange={(e) => setSelectedStakeholder(e.target.value)}
              className="text-sm border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Stakeholders</option>
              <option value="manufacturer">Manufacturer</option>
              <option value="logistics">Logistics</option>
              <option value="customs">Customs</option>
              <option value="hospital">Hospital</option>
            </select>
            
            <select
              value={alertsFilter}
              onChange={(e) => setAlertsFilter(e.target.value)}
              className="text-sm border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Alerts</option>
              <option value="danger">Critical Only</option>
              <option value="warning">Warnings</option>
              <option value="info">Info</option>
              <option value="success">Success</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <label className="text-sm font-medium">Temperature:</label>
              <select
                value={temperatureUnit}
                onChange={(e) => setTemperatureUnit(e.target.value)}
                className="text-sm border rounded px-2 py-1"
              >
                <option value="C">Celsius (°C)</option>
                <option value="F">Fahrenheit (°F)</option>
              </select>
            </div>
            
            <button
              onClick={() => setShowAnalytics(!showAnalytics)}
              className={`p-2 rounded-lg flex items-center space-x-1 ${showAnalytics ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 hover:bg-gray-200'}`}
            >
              <BarChart3 className="h-4 w-4" />
              <span className="text-sm">Analytics</span>
            </button>
            
            <button
              onClick={() => setShowMap(!showMap)}
              className={`p-2 rounded-lg flex items-center space-x-1 ${showMap ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 hover:bg-gray-200'}`}
            >
              <Map className="h-4 w-4" />
              <span className="text-sm">Map</span>
            </button>
          </div>
        </div>
      </div>

      {/* Analytics Dashboard */}
      {showAnalytics && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
          <div className="max-w-7xl mx-auto px-4 py-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center text-neutral-800">
              <TrendingUp className="h-5 w-5 mr-2" />
              Real-time Blockchain Analytics
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
              <div className="bg-white rounded-lg p-4 shadow-sm border border-blue-200">
                <div className="text-2xl font-bold text-blue-900">{analytics.totalShipments}</div>
                <div className="text-sm text-blue-600 font-medium">Total Shipments</div>
                <div className="text-xs text-gray-500 mt-1">On blockchain</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-yellow-200">
                <div className="text-2xl font-bold text-yellow-900">{analytics.inTransit}</div>
                <div className="text-sm text-yellow-600 font-medium">In Transit</div>
                <div className="text-xs text-gray-500 mt-1">Active tracking</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-green-200">
                <div className="text-2xl font-bold text-green-900">{analytics.delivered}</div>
                <div className="text-sm text-green-600 font-medium">Delivered</div>
                <div className="text-xs text-gray-500 mt-1">Successful</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-red-200">
                <div className="text-2xl font-bold text-red-900">{analytics.compromised}</div>
                <div className="text-sm text-red-600 font-medium">Compromised</div>
                <div className="text-xs text-gray-500 mt-1">Failed compliance</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-orange-200">
                <div className="text-2xl font-bold text-orange-900">{analytics.criticalAlerts}</div>
                <div className="text-sm text-orange-600 font-medium">Critical Alerts</div>
                <div className="text-xs text-gray-500 mt-1">Immediate action</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-purple-200">
                <div className="text-2xl font-bold text-purple-900">{analytics.totalAlerts}</div>
                <div className="text-sm text-purple-600 font-medium">Total Alerts</div>
                <div className="text-xs text-gray-500 mt-1">All events</div>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-sm border border-indigo-200">
                <div className="text-2xl font-bold text-indigo-900">{analytics.complianceRate}%</div>
                <div className="text-sm text-indigo-600 font-medium">Compliance Rate</div>
                <div className="text-xs text-gray-500 mt-1">Success ratio</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Shipment Form Modal */}
      {showCustomForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-lg mx-4 max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Create Custom Shipment</h3>
              <button
                onClick={() => setShowCustomForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Product Name *</label>
                <input
                  type="text"
                  value={customShipmentForm.product}
                  onChange={(e) => setCustomShipmentForm({...customShipmentForm, product: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., COVID-19 Vaccine, Cancer Treatment"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Quantity</label>
                  <input
                    type="number"
                    value={customShipmentForm.quantity}
                    onChange={(e) => setCustomShipmentForm({...customShipmentForm, quantity: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                    placeholder="1000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Priority</label>
                  <select
                    value={customShipmentForm.priority}
                    onChange={(e) => setCustomShipmentForm({...customShipmentForm, priority: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                    <option value="critical">Critical Priority</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Manufacturer</label>
                <input
                  type="text"
                  value={customShipmentForm.manufacturer}
                  onChange={(e) => setCustomShipmentForm({...customShipmentForm, manufacturer: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Pfizer Berlin, Moderna Cambridge"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Origin Location *</label>
                <input
                  type="text"
                  value={customShipmentForm.origin}
                  onChange={(e) => setCustomShipmentForm({...customShipmentForm, origin: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Berlin, Germany"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Destination *</label>
                <input
                  type="text"
                  value={customShipmentForm.destination}
                  onChange={(e) => setCustomShipmentForm({...customShipmentForm, destination: e.target.value})}
                  className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Apollo Hospital Mumbai"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Min Temperature (°C)</label>
                  <input
                    type="number"
                    value={customShipmentForm.minTemp}
                    onChange={(e) => setCustomShipmentForm({...customShipmentForm, minTemp: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                    placeholder="2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Max Temperature (°C)</label>
                  <input
                    type="number"
                    value={customShipmentForm.maxTemp}
                    onChange={(e) => setCustomShipmentForm({...customShipmentForm, maxTemp: e.target.value})}
                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                    placeholder="8"
                  />
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowCustomForm(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 border rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={createCustomShipment}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Shipment
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Enhanced Shipments List */}
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center">
                  <Truck className="h-5 w-5 mr-2" />
                  Active Shipments ({filteredShipments.length})
                </h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setAutoRefresh(!autoRefresh)}
                    className={`p-2 rounded-lg ${autoRefresh ? 'bg-green-100 text-green-600' : 'bg-gray-100'}`}
                    title="Auto Refresh"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              {filteredShipments.length === 0 ? (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500 mb-4">
                    {searchTerm || selectedStakeholder !== 'all' ? 'No shipments match your filters.' : 'No shipments yet.'}
                  </p>
                  <button
                    onClick={createSampleShipment}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Create Demo Shipment
                  </button>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {filteredShipments.map(shipment => (
                    <div
                      key={shipment.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md ${
                        activeShipment?.id === shipment.id ? 'border-blue-500 bg-blue-50 shadow-md' : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setActiveShipment(shipment)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-medium text-sm">{shipment.id}</span>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(shipment.priority)}`}>
                            {shipment.priority.toUpperCase()}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(shipment.status)}`}>
                            {shipment.status}
                          </span>
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-600 space-y-1">
                        <div className="flex items-center">
                          <Package className="h-4 w-4 mr-2 text-blue-500" />
                          <span className="font-medium">{shipment.product}</span>
                        </div>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2 text-green-500" />
                          <span>{shipment.origin}</span>
                        </div>
                        <div className="flex items-center">
                          <Navigation className="h-4 w-4 mr-2 text-purple-500" />
                          <span>{shipment.destination}</span>
                        </div>
                        {shipment.currentLocation && (
                          <div className="flex items-center text-blue-600">
                            <Compass className="h-4 w-4 mr-2" />
                            <span className="font-medium">Currently: {shipment.currentLocation}</span>
                          </div>
                        )}
                        {shipment.temperatureHistory.length > 0 && (
                          <div className="flex items-center">
                            <Thermometer className="h-4 w-4 mr-2 text-red-500" />
                            <span>Latest: {convertTemperature(shipment.temperatureHistory[shipment.temperatureHistory.length - 1]?.temperature || 0)}°{temperatureUnit}</span>
                          </div>
                        )}
                      </div>
                      
                      {shipment.alerts.length > 0 && (
                        <div className="mt-3 flex items-center justify-between bg-red-50 rounded px-2 py-1">
                          <div className="flex items-center text-red-600">
                            <AlertTriangle className="h-4 w-4 mr-1" />
                            <span className="text-xs font-medium">{shipment.alerts.length} alerts</span>
                          </div>
                          <span className="text-xs text-red-500">
                            {shipment.alerts.filter(a => a.severity === 'CRITICAL').length} critical
                          </span>
                        </div>
                      )}
                      
                      {shipment.lastUpdated && (
                        <div className="mt-2 text-xs text-gray-400 flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          Last update: {shipment.lastUpdated.toLocaleTimeString()}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Enhanced Alerts Panel */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold flex items-center">
                  <Bell className="h-5 w-5 mr-2" />
                  Smart Contract Alerts ({filteredAlerts.length})
                </h2>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={clearAllAlerts}
                    className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 border rounded"
                    disabled={alerts.length === 0}
                  >
                    Clear All
                  </button>
                </div>
              </div>
              
              {filteredAlerts.length === 0 ? (
                <div className="text-center py-6">
                  <CheckCircle className="h-12 w-12 mx-auto text-green-300 mb-3" />
                  <p className="text-gray-500">No alerts - All systems operational</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {filteredAlerts.slice(0, 15).map((alert, index) => (
                    <div
                      key={index}
                      className={`border rounded-lg p-3 ${getAlertColor(alert.type)} transition-all hover:shadow-sm`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium leading-relaxed">{alert.message}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            {alert.severity && (
                              <span className={`text-xs px-2 py-1 rounded font-medium ${
                                alert.severity === 'CRITICAL' ? 'bg-red-200 text-red-800' :
                                alert.severity === 'HIGH' ? 'bg-orange-200 text-orange-800' :
                                alert.severity === 'MEDIUM' ? 'bg-yellow-200 text-yellow-800' :
                                'bg-blue-200 text-blue-800'
                              }`}>
                                {alert.severity}
                              </span>
                            )}
                            {alert.stakeholder && (
                              <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded">
                                {alert.stakeholder.toUpperCase()}
                              </span>
                            )}
                            {alert.location && (
                              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                                📍 {alert.location.split(',')[0]}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <p className="text-xs mt-2 text-gray-500 flex items-center">
                        <Timer className="h-3 w-3 mr-1" />
                        {alert.timestamp.toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Enhanced Shipment Details */}
          <div className="lg:col-span-2">
            {activeShipment ? (
              <div className="space-y-6">
                {/* Comprehensive Shipment Overview */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-semibold text-gray-900">Shipment {activeShipment.id}</h2>
                      <p className="text-gray-500 mt-1">
                        Created {activeShipment.createdAt.toLocaleString()} • 
                        Last updated {activeShipment.lastUpdated?.toLocaleTimeString() || 'Never'}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-2 rounded-lg text-sm font-medium border ${getPriorityColor(activeShipment.priority)}`}>
                        🚨 {activeShipment.priority.toUpperCase()} PRIORITY
                      </span>
                      <span className={`px-3 py-2 rounded-lg text-sm font-medium ${getStatusColor(activeShipment.status)}`}>
                        {activeShipment.status === 'InTransit' && '🚛 '}
                        {activeShipment.status === 'Delivered' && '✅ '}
                        {activeShipment.status === 'Compromised' && '❌ '}
                        {activeShipment.status === 'Created' && '📦 '}
                        {activeShipment.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold mb-3 text-gray-900 flex items-center">
                        <Package className="h-4 w-4 mr-2" />
                        Product Information
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Product:</span>
                          <span className="font-medium text-right text-neutral-800">{activeShipment.product}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Quantity:</span>
                          <span className="font-medium text-neutral-800">{activeShipment.quantity.toLocaleString()} units</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Manufacturer:</span>
                          <span className="font-medium text-neutral-800 text-right">{activeShipment.manufacturer}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Temp Range:</span>
                          <span className="font-medium text-neutral-800 text-blue-600">
                            {convertTemperature(activeShipment.tempRange.min)}° to {convertTemperature(activeShipment.tempRange.max)}°{temperatureUnit}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold mb-3 text-gray-900 flex items-center">
                        <MapPin className="h-4 w-4 mr-2" />
                        Logistics Information
                      </h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Origin:</span>
                          <span className="font-medium text-neutral-600">{activeShipment.origin}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Destination:</span>
                          <span className="font-medium text-neutral-600">{activeShipment.destination}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Current Location:</span>
                          <span className="font-medium text-blue-600">{activeShipment.currentLocation || 'Preparing for shipment'}</span>
                        </div>
                        <div className="flex justify-start gap-2">
                          <span className="text-gray-600">ETA:</span>
                          <span className="font-medium text-neutral-600">{activeShipment.estimatedDelivery?.toLocaleDateString() || 'Calculating...'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-4">
                      <h3 className="font-semibold mb-3 text-gray-900 flex items-center">
                        <Activity className="h-4 w-4 mr-2" />
                        IoT Device Status
                      </h3>
                      <div className="space-y-3 text-sm">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <Thermometer className="h-4 w-4 mr-2 text-blue-500" />
                            <span>Temperature Sensor</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Battery className={`h-3 w-3 ${
                              (activeShipment.iotDevices?.temperatureSensor?.battery || 0) > 50 ? 'text-green-500' : 
                              (activeShipment.iotDevices?.temperatureSensor?.battery || 0) > 20 ? 'text-neutral-500' : 'text-red-500'
                            }`} />
                            <span className="font-medium">{Math.round(activeShipment.iotDevices?.temperatureSensor?.battery || 0)}%</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2 text-green-500" />
                            <span>GPS Tracker</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Battery className={`h-3 w-3 ${
                              (activeShipment.iotDevices?.gpsSensor?.battery || 0) > 50 ? 'text-green-500' : 
                              (activeShipment.iotDevices?.gpsSensor?.battery || 0) > 20 ? 'text-yellow-500' : 'text-red-500'
                            }`} />
                            <span className="font-medium">{Math.round(activeShipment.iotDevices?.gpsSensor?.battery || 0)}%</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <Activity className="h-4 w-4 mr-2 text-purple-500" />
                            <span>Humidity Sensor</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Battery className={`h-3 w-3 ${
                              (activeShipment.iotDevices?.humiditySensor?.battery || 0) > 50 ? 'text-green-500' : 
                              (activeShipment.iotDevices?.humiditySensor?.battery || 0) > 20 ? 'text-yellow-500' : 'text-red-500'
                            }`} />
                            <span className="font-medium">{Math.round(activeShipment.iotDevices?.humiditySensor?.battery || 0)}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Compliance Status */}
                  <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border">
                    <h3 className="font-semibold mb-3 flex items-center">
                      <Shield className="h-4 w-4 mr-2" />
                      Regulatory Compliance Status
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {Object.entries(activeShipment.compliance || {}).map(([key, value]) => (
                        <div key={key} className="flex items-center space-x-2">
                          {value ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-500" />
                          )}
                          <span className="text-sm font-medium">{key.toUpperCase()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Interactive Journey Map */}
                {showMap && (
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Globe className="h-5 w-5 mr-2" />
                      Real-time Journey Tracking
                    </h3>
                    <div className="bg-gradient-to-br from-blue-100 via-green-100 to-purple-100 rounded-lg p-6">
                      <div className="text-center mb-6">
                        <Map className="h-16 w-16 mx-auto text-blue-500 mb-3" />
                        <p className="text-gray-600 mb-4">Live GPS tracking visualization</p>
                      </div>
                      
                      {activeShipment.locationHistory.length > 0 ? (
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-sm text-gray-600 mb-4">
                            <span>Journey Progress: {activeShipment.locationHistory.length}/5 checkpoints</span>
                            <span>{Math.round((activeShipment.locationHistory.length / 5) * 100)}% complete</span>
                          </div>
                          
                          <div className="relative">
                            <div className="flex justify-between items-center">
                              {[
                                { name: 'Berlin', icon: Building2 },
                                { name: 'Frankfurt', icon: Plane },
                                { name: 'Dubai', icon: Plane },
                                { name: 'Mumbai Airport', icon: Truck },
                                { name: 'Hospital', icon: Home }
                              ].map((checkpoint, index) => {
                                const reached = index < activeShipment.locationHistory.length;
                                const current = index === activeShipment.locationHistory.length - 1;
                                const Icon = checkpoint.icon;
                                
                                return (
                                  <div key={index} className="flex flex-col items-center">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${
                                      current ? 'bg-blue-500 text-white animate-pulse' :
                                      reached ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-500'
                                    }`}>
                                      <Icon className="h-4 w-4" />
                                    </div>
                                    <p className={`text-xs text-center ${current ? 'font-bold text-blue-600' : reached ? 'text-green-600' : 'text-gray-500'}`}>
                                      {checkpoint.name}
                                    </p>
                                    {reached && activeShipment.locationHistory[index] && (
                                      <p className="text-xs text-gray-400 mt-1">
                                        {activeShipment.locationHistory[index].timestamp.toLocaleTimeString()}
                                      </p>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                            
                            {/* Progress Line */}
                            <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-300 -z-10">
                              <div 
                                className="h-full bg-blue-500 transition-all duration-1000"
                                style={{ width: `${(activeShipment.locationHistory.length - 1) / 4 * 100}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p className="text-center text-gray-500">Journey not started</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Advanced Temperature Monitoring */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Thermometer className="h-5 w-5 mr-2" />
                    Cold Chain Monitoring & Smart Contract Events
                  </h3>
                  
                  {activeShipment.temperatureHistory.length > 0 ? (
                    <div className="space-y-4">
                      {/* Temperature Chart Visualization */}
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-medium mb-3">Temperature Timeline</h4>
                        <div className="relative h-32 bg-white rounded border">
                          <div className="absolute inset-0 flex items-end justify-between p-2">
                            {activeShipment.temperatureHistory.slice(-10).map((reading, index) => {
                              const height = Math.max(10, Math.min(90, 
                                ((reading.temperature - activeShipment.tempRange.min) / 
                                (activeShipment.tempRange.max - activeShipment.tempRange.min)) * 80 + 10
                              ));
                              const isInRange = reading.temperature >= activeShipment.tempRange.min && 
                                              reading.temperature <= activeShipment.tempRange.max;
                              
                              return (
                                <div
                                  key={index}
                                  className={`w-6 rounded-t ${isInRange ? 'bg-green-400' : 'bg-red-400'} relative`}
                                  style={{ height: `${height}%` }}
                                  title={`${reading.temperature}°C at ${reading.timestamp.toLocaleTimeString()}`}
                                >
                                  <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-mono">
                                    {reading.temperature}°
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                          
                          {/* Temperature range indicators */}
                          <div className="absolute left-0 right-0 border-t-2 border-green-300 border-dashed" 
                               style={{ top: '20%' }}>
                            <span className="absolute -left-12 -top-2 text-xs text-green-600 font-medium">
                              {convertTemperature(activeShipment.tempRange.max)}°{temperatureUnit}
                            </span>
                          </div>
                          <div className="absolute left-0 right-0 border-t-2 border-green-300 border-dashed" 
                               style={{ top: '80%' }}>
                            <span className="absolute -left-12 -top-2 text-xs text-green-600 font-medium">
                              {convertTemperature(activeShipment.tempRange.min)}°{temperatureUnit}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Recent Temperature Readings */}
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-medium mb-3">Recent Readings</h4>
                        <div className="space-y-2 max-h-32 overflow-y-auto">
                          {activeShipment.temperatureHistory.slice(-5).reverse().map((reading, index) => {
                            const isInRange = reading.temperature >= activeShipment.tempRange.min && 
                                            reading.temperature <= activeShipment.tempRange.max;
                            
                            return (
                              <div key={index} className="flex items-center justify-between text-sm">
                                <div className="flex items-center space-x-2">
                                  <div className={`w-3 h-3 rounded-full ${isInRange ? 'bg-green-400' : 'bg-red-400'}`} />
                                  <span className="font-mono">{convertTemperature(reading.temperature)}°{temperatureUnit}</span>
                                  <span className="text-gray-500">| {reading.humidity}% humidity</span>
                                </div>
                                <div className="text-gray-400">
                                  <span>{reading.timestamp.toLocaleTimeString()}</span>
                                  {reading.location && (
                                    <span className="ml-2 text-blue-600">📍 {reading.location.split(',')[0]}</span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Thermometer className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500">No temperature data yet</p>
                      <p className="text-sm text-gray-400">Readings will appear when shipment is in transit</p>
                    </div>
                  )}
                </div>

                {/* Custody Chain & Blockchain Events */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    Custody Chain & Blockchain Events
                  </h3>
                  
                  {activeShipment.custodyHistory.length > 0 ? (
                    <div className="space-y-3">
                      {activeShipment.custodyHistory.map((custody, index) => (
                        <div key={index} className="border rounded-lg p-4 bg-gray-50">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center space-x-2">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <span className="text-blue-600 font-bold text-sm">{index + 1}</span>
                              </div>
                              <div>
                                <p className="font-medium text-sm">
                                  {custody.from ? `${custody.from} → ${custody.to}` : `Initial custody: ${custody.to}`}
                                </p>
                                <p className="text-xs text-gray-500">{custody.description || 'Custody transfer'}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-600">{custody.location}</p>
                              <p className="text-xs text-gray-400">{custody.timestamp.toLocaleString()}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-4 mt-3 text-xs">
                            <span className="flex items-center space-x-1">
                              <Shield className="h-3 w-3 text-green-500" />
                              <span>Blockchain verified</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <CheckCircle className="h-3 w-3 text-blue-500" />
                              <span>Smart contract executed</span>
                            </span>
                            {custody.transport && (
                              <span className="flex items-center space-x-1">
                                <Truck className="h-3 w-3 text-purple-500" />
                                <span>Via {custody.transport}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <Users className="h-12 w-12 mx-auto text-gray-300 mb-3" />
                      <p className="text-gray-500">No custody transfers yet</p>
                    </div>
                  )}
                </div>

                {/* Shipment Alerts */}
                {activeShipment.alerts && activeShipment.alerts.length > 0 && (
                  <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <AlertTriangle className="h-5 w-5 mr-2" />
                      Shipment-Specific Alerts ({activeShipment.alerts.length})
                    </h3>
                    
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {activeShipment.alerts.map((alert, index) => (
                        <div
                          key={index}
                          className={`border rounded-lg p-3 ${getAlertColor(alert.type)}`}
                        >
                          <p className="text-sm font-medium">{alert.message}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className={`text-xs px-2 py-1 rounded font-medium ${
                              alert.severity === 'CRITICAL' ? 'bg-red-200 text-red-800' :
                              alert.severity === 'HIGH' ? 'bg-orange-200 text-orange-800' :
                              alert.severity === 'MEDIUM' ? 'bg-yellow-200 text-yellow-800' :
                              'bg-blue-200 text-blue-800'
                            }`}>
                              {alert.severity}
                            </span>
                            {alert.location && (
                              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                                📍 {alert.location.split(',')[0]}
                              </span>
                            )}
                          </div>
                          <p className="text-xs mt-2 text-gray-500">
                            {alert.timestamp.toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Welcome State */
              <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <Package className="h-24 w-24 mx-auto text-gray-300 mb-6" />
                <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                  Welcome to KitChain Clinical Logistics
                </h2>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  Advanced blockchain-powered tracking for pharmaceutical cold chain logistics. 
                  Monitor temperature-sensitive medical supplies with real-time IoT sensors and smart contracts.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-lg mx-auto mb-8">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <Shield className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                    <h3 className="font-semibold text-blue-900">Blockchain Security</h3>
                    <p className="text-sm text-blue-700">Immutable records on Hyperledger Fabric</p>
                  </div>
                  
                  <div className="bg-green-50 rounded-lg p-4">
                    <Activity className="h-8 w-8 text-green-500 mx-auto mb-2" />
                    <h3 className="font-semibold text-green-900">IoT Monitoring</h3>
                    <p className="text-sm text-green-700">Real-time temperature and location tracking</p>
                  </div>
                  
                  <div className="bg-purple-50 rounded-lg p-4">
                    <Bell className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                    <h3 className="font-semibold text-purple-900">Smart Alerts</h3>
                    <p className="text-sm text-purple-700">Automated compliance monitoring</p>
                  </div>
                  
                  <div className="bg-orange-50 rounded-lg p-4">
                    <Globe className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                    <h3 className="font-semibold text-orange-900">Global Tracking</h3>
                    <p className="text-sm text-orange-700">End-to-end supply chain visibility</p>
                  </div>
                </div>
                
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={createSampleShipment}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                  >
                    <Zap className="h-5 w-5" />
                    <span>Try Demo Shipment</span>
                  </button>
                  
                  <button
                    onClick={() => setShowCustomForm(true)}
                    className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                  >
                    <Upload className="h-5 w-5" />
                    <span>Create Custom</span>
                  </button>
                </div>
                
                <div className="mt-8 text-sm text-gray-500">
                  <p>🔬 Simulating real-world pharmaceutical logistics scenarios</p>
                  <p>🌍 Supporting global healthcare supply chains</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClinicalLogisticsPoC;