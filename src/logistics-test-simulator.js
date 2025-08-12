class LogisticsTestSimulator {
    constructor(logisticsApp) {
      this.app = logisticsApp;
      this.testResults = [];
      this.currentTestSuite = '';
      this.testStartTime = null;
      this.testScenarios = this.initializeTestScenarios();
    }
  
    // Initialize comprehensive test scenarios
    initializeTestScenarios() {
      return {
        normalOperations: [
          {
            name: "Standard COVID Vaccine Delivery",
            description: "Normal temperature-controlled vaccine shipment from Berlin to Mumbai",
            shipment: {
              product: 'COVID-19 Vaccine (BNT162b2)',
              quantity: 1000,
              manufacturer: 'Pfizer Berlin',
              origin: 'Berlin, Germany',
              destination: 'Apollo Hospital Mumbai',
              tempRange: { min: 2, max: 8 },
              priority: 'high'
            },
            expectedOutcome: 'delivered',
            simulateBreaches: false
          },
          {
            name: "Cancer Treatment Ultra-Cold Chain",
            description: "Ultra-low temperature CAR-T therapy shipment",
            shipment: {
              product: 'CAR-T Cell Therapy',
              quantity: 25,
              manufacturer: 'Novartis Basel',
              origin: 'Basel, Switzerland',
              destination: 'Tata Memorial Hospital Mumbai',
              tempRange: { min: -80, max: -60 },
              priority: 'critical'
            },
            expectedOutcome: 'delivered',
            simulateBreaches: false
          }
        ],
  
        temperatureBreaches: [
          {
            name: "Minor Temperature Excursion",
            description: "Vaccine experiences minor temperature breach during Dubai transit",
            shipment: {
              product: 'Influenza Vaccine',
              quantity: 500,
              manufacturer: 'Sanofi Paris',
              origin: 'Paris, France',
              destination: 'AIIMS Delhi',
              tempRange: { min: 2, max: 8 },
              priority: 'medium'
            },
            expectedOutcome: 'delivered',
            simulateBreaches: true,
            breachScenario: {
              location: 'Dubai Airport, UAE',
              temperature: 12.5,
              duration: 15, // minutes
              severity: 'MEDIUM'
            }
          },
          {
            name: "Critical Temperature Failure",
            description: "Insulin shipment experiences critical temperature breach",
            shipment: {
              product: 'Insulin Glargine',
              quantity: 1500,
              manufacturer: 'Novo Nordisk Denmark',
              origin: 'Copenhagen, Denmark',
              destination: 'Fortis Hospital Delhi',
              tempRange: { min: 2, max: 8 },
              priority: 'high'
            },
            expectedOutcome: 'compromised',
            simulateBreaches: true,
            breachScenario: {
              location: 'Mumbai Airport, India',
              temperature: 18.7,
              duration: 45, // minutes
              severity: 'CRITICAL'
            }
          },
          {
            name: "Ultra-Cold Chain Failure",
            description: "CAR-T therapy experiences catastrophic temperature failure",
            shipment: {
              product: 'CAR-T Cell Therapy',
              quantity: 10,
              manufacturer: 'Gilead Sciences',
              origin: 'California, USA',
              destination: 'Apollo Hospital Chennai',
              tempRange: { min: -80, max: -60 },
              priority: 'critical'
            },
            expectedOutcome: 'compromised',
            simulateBreaches: true,
            breachScenario: {
              location: 'Frankfurt Airport, Germany',
              temperature: -45.2,
              duration: 120, // minutes
              severity: 'CRITICAL'
            }
          }
        ],
  
        deviceFailures: [
          {
            name: "GPS Sensor Malfunction",
            description: "GPS tracking fails during transit, location updates stop",
            shipment: {
              product: 'Monoclonal Antibodies',
              quantity: 200,
              manufacturer: 'Roche Switzerland',
              origin: 'Basel, Switzerland',
              destination: 'Max Hospital Delhi',
              tempRange: { min: 2, max: 8 },
              priority: 'high'
            },
            expectedOutcome: 'delivered',
            deviceFailure: {
              device: 'gps',
              failurePoint: 'Dubai Airport, UAE',
              recoveryPoint: 'Mumbai Airport, India'
            }
          },
          {
            name: "Temperature Sensor Battery Drain",
            description: "Temperature sensor battery critically low during transit",
            shipment: {
              product: 'COVID-19 Booster Vaccine',
              quantity: 750,
              manufacturer: 'Moderna Cambridge',
              origin: 'Cambridge, USA',
              destination: 'Manipal Hospital Bangalore',
              tempRange: { min: 2, max: 8 },
              priority: 'high'
            },
            expectedOutcome: 'delivered',
            deviceFailure: {
              device: 'temperature',
              failurePoint: 'Dubai Airport, UAE',
              batteryLevel: 5
            }
          }
        ],
  
        logisticsEdgeCases: [
          {
            name: "Customs Delay Scenario",
            description: "Extended customs clearance causing delayed delivery",
            shipment: {
              product: 'Rare Disease Treatment',
              quantity: 50,
              manufacturer: 'Orphan Pharma Belgium',
              origin: 'Brussels, Belgium',
              destination: 'PGIMER Chandigarh',
              tempRange: { min: 2, max: 8 },
              priority: 'critical'
            },
            expectedOutcome: 'delivered',
            logisticsDelay: {
              location: 'Mumbai Airport, India',
              delayHours: 24,
              reason: 'Additional regulatory documentation required'
            }
          },
          {
            name: "Emergency Rerouting",
            description: "Flight cancellation requires emergency rerouting through different hub",
            shipment: {
              product: 'Emergency Blood Products',
              quantity: 100,
              manufacturer: 'Red Cross Switzerland',
              origin: 'Geneva, Switzerland',
              destination: 'Emergency Hospital Mumbai',
              tempRange: { min: 2, max: 8 },
              priority: 'critical'
            },
            expectedOutcome: 'delivered',
            rerouting: {
              originalRoute: ['Geneva', 'Frankfurt', 'Dubai', 'Mumbai'],
              newRoute: ['Geneva', 'Paris', 'Doha', 'Mumbai'],
              reason: 'Flight cancellation due to weather'
            }
          }
        ],
  
        complianceTests: [
          {
            name: "GDPR Compliance Violation",
            description: "Shipment metadata handling violates GDPR requirements",
            shipment: {
              product: 'Personalized Gene Therapy',
              quantity: 1,
              manufacturer: 'GeneTech Berlin',
              origin: 'Berlin, Germany',
              destination: 'Apollo Hospital Mumbai',
              tempRange: { min: 2, max: 8 },
              priority: 'critical'
            },
            expectedOutcome: 'compromised',
            complianceIssue: {
              type: 'gdpr',
              violation: 'Patient data not properly anonymized in blockchain records'
            }
          },
          {
            name: "FDA Import Documentation Missing",
            description: "Critical FDA documentation missing for US-manufactured product",
            shipment: {
              product: 'FDA-Approved Cancer Drug',
              quantity: 300,
              manufacturer: 'Johnson & Johnson USA',
              origin: 'New Jersey, USA',
              destination: 'Tata Memorial Mumbai',
              tempRange: { min: 2, max: 8 },
              priority: 'high'
            },
            expectedOutcome: 'compromised',
            complianceIssue: {
              type: 'fda',
              violation: 'Import license documentation incomplete'
            }
          }
        ],
  
        stressTests: [
          {
            name: "High Volume Concurrent Shipments",
            description: "Multiple simultaneous shipments testing system capacity",
            shipments: [
              {
                product: 'COVID Vaccine Batch A',
                quantity: 2000,
                manufacturer: 'Pfizer Berlin',
                origin: 'Berlin, Germany',
                destination: 'Apollo Mumbai',
                tempRange: { min: 2, max: 8 },
                priority: 'high'
              },
              {
                product: 'COVID Vaccine Batch B',
                quantity: 2000,
                manufacturer: 'Pfizer Berlin',
                origin: 'Berlin, Germany',
                destination: 'Fortis Delhi',
                tempRange: { min: 2, max: 8 },
                priority: 'high'
              },
              {
                product: 'Insulin Emergency Supply',
                quantity: 3000,
                manufacturer: 'Novo Nordisk',
                origin: 'Copenhagen, Denmark',
                destination: 'AIIMS Delhi',
                tempRange: { min: 2, max: 8 },
                priority: 'critical'
              }
            ],
            expectedOutcome: 'delivered',
            concurrentSimulation: true
          },
          {
            name: "Rapid Alert Generation",
            description: "Multiple alerts generated in quick succession",
            shipment: {
              product: 'Unstable Test Compound',
              quantity: 10,
              manufacturer: 'Research Lab Berlin',
              origin: 'Berlin, Germany',
              destination: 'Research Hospital Mumbai',
              tempRange: { min: -70, max: -65 },
              priority: 'critical'
            },
            expectedOutcome: 'compromised',
            rapidAlerts: true
          }
        ]
      };
    }
  
    // Main test execution method
    async runAllTests() {
      console.log("🧪 Starting Clinical Logistics Test Suite");
      console.log("==========================================");
      
      this.testStartTime = new Date();
      this.testResults = [];
  
      try {
        // Run all test suites
        await this.runTestSuite('Normal Operations', this.testScenarios.normalOperations);
        await this.runTestSuite('Temperature Breaches', this.testScenarios.temperatureBreaches);
        await this.runTestSuite('Device Failures', this.testScenarios.deviceFailures);
        await this.runTestSuite('Logistics Edge Cases', this.testScenarios.logisticsEdgeCases);
        await this.runTestSuite('Compliance Tests', this.testScenarios.complianceTests);
        await this.runTestSuite('Stress Tests', this.testScenarios.stressTests);
  
        // Generate comprehensive report
        this.generateTestReport();
        
      } catch (error) {
        console.error("❌ Test suite execution failed:", error);
      }
    }
  
    // Run specific test suite
    async runTestSuite(suiteName, testCases) {
      this.currentTestSuite = suiteName;
      console.log(`\n📋 Running Test Suite: ${suiteName}`);
      console.log("-".repeat(50));
  
      for (let i = 0; i < testCases.length; i++) {
        const testCase = testCases[i];
        console.log(`\n🔬 Test ${i + 1}: ${testCase.name}`);
        console.log(`   Description: ${testCase.description}`);
        
        try {
          const result = await this.executeTestCase(testCase);
          this.testResults.push({
            suite: suiteName,
            testCase: testCase.name,
            result,
            timestamp: new Date()
          });
        } catch (error) {
          console.error(`   ❌ Test failed: ${error.message}`);
          this.testResults.push({
            suite: suiteName,
            testCase: testCase.name,
            result: { success: false, error: error.message },
            timestamp: new Date()
          });
        }
  
        // Wait between tests to avoid overwhelming the system
        await this.delay(2000);
      }
    }
  
    // Execute individual test case
    async executeTestCase(testCase) {
      const startTime = Date.now();
      let shipment;
  
      try {
        // Handle stress tests with multiple shipments
        if (testCase.concurrentSimulation && testCase.shipments) {
          return await this.executeStressTest(testCase);
        }
  
        // Create shipment
        console.log("   📦 Creating shipment...");
        shipment = this.app.createShipment(testCase.shipment);
        
        if (!shipment) {
          throw new Error("Failed to create shipment");
        }
  
        console.log(`   ✅ Shipment created: ${shipment.id}`);
  
        // Start simulation with modifications based on test case
        if (testCase.deviceFailure) {
          await this.simulateDeviceFailure(shipment.id, testCase.deviceFailure);
        } else if (testCase.simulateBreaches && testCase.breachScenario) {
          await this.simulateTemperatureBreach(shipment.id, testCase.breachScenario);
        } else if (testCase.logisticsDelay) {
          await this.simulateLogisticsDelay(shipment.id, testCase.logisticsDelay);
        } else if (testCase.complianceIssue) {
          await this.simulateComplianceIssue(shipment.id, testCase.complianceIssue);
        } else if (testCase.rapidAlerts) {
          await this.simulateRapidAlerts(shipment.id);
        } else {
          // Normal simulation
          this.app.startIoTSimulation(shipment.id);
        }
  
        // Wait for simulation to complete
        await this.waitForShipmentCompletion(shipment.id, 30000); // 30 second timeout
  
        // Validate results
        const finalShipment = this.app.shipments.find(s => s.id === shipment.id);
        const testPassed = this.validateTestResult(finalShipment, testCase.expectedOutcome);
  
        const duration = Date.now() - startTime;
        console.log(`   ${testPassed ? '✅' : '❌'} Test ${testPassed ? 'PASSED' : 'FAILED'} (${duration}ms)`);
        
        return {
          success: testPassed,
          shipmentId: shipment.id,
          finalStatus: finalShipment.status,
          expectedStatus: testCase.expectedOutcome,
          duration,
          alertsGenerated: finalShipment.alerts?.length || 0,
          breachesDetected: finalShipment.alerts?.filter(a => a.type === 'danger').length || 0
        };
  
      } catch (error) {
        console.error(`   ❌ Test execution error: ${error.message}`);
        return {
          success: false,
          error: error.message,
          duration: Date.now() - startTime
        };
      }
    }
  
    // Simulate device failure scenarios
    async simulateDeviceFailure(shipmentId, failureConfig) {
      console.log(`   🔧 Simulating ${failureConfig.device} device failure at ${failureConfig.failurePoint}`);
      
      // Start normal simulation
      this.app.startIoTSimulation(shipmentId);
      
      // Wait for shipment to reach failure point
      await this.waitForLocation(shipmentId, failureConfig.failurePoint);
      
      // Simulate device failure
      const shipment = this.app.shipments.find(s => s.id === shipmentId);
      if (shipment) {
        if (failureConfig.device === 'gps') {
          // Stop location updates
          this.app.setShipments(prev => prev.map(s => 
            s.id === shipmentId ? {
              ...s,
              iotDevices: {
                ...s.iotDevices,
                gpsSensor: { ...s.iotDevices.gpsSensor, status: 'failed', battery: 0 }
              }
            } : s
          ));
          
          // Generate device failure alert
          const alert = {
            type: 'danger',
            message: `🔴 GPS sensor failure detected at ${failureConfig.failurePoint}`,
            shipmentId,
            timestamp: new Date(),
            severity: 'HIGH',
            stakeholder: 'iot',
            location: failureConfig.failurePoint
          };
          
          this.app.setAlerts(prev => [alert, ...prev]);
          
        } else if (failureConfig.device === 'temperature') {
          // Drain battery rapidly
          this.app.setShipments(prev => prev.map(s => 
            s.id === shipmentId ? {
              ...s,
              iotDevices: {
                ...s.iotDevices,
                temperatureSensor: { 
                  ...s.iotDevices.temperatureSensor, 
                  battery: failureConfig.batteryLevel || 5 
                }
              }
            } : s
          ));
          
          const alert = {
            type: 'warning',
            message: `🔋 Temperature sensor battery critically low (${failureConfig.batteryLevel || 5}%)`,
            shipmentId,
            timestamp: new Date(),
            severity: 'HIGH',
            stakeholder: 'iot',
            location: failureConfig.failurePoint
          };
          
          this.app.setAlerts(prev => [alert, ...prev]);
        }
      }
    }
  
    // Simulate temperature breach scenarios
    async simulateTemperatureBreach(shipmentId, breachConfig) {
      console.log(`   🌡️ Simulating temperature breach: ${breachConfig.temperature}°C at ${breachConfig.location}`);
      
      // Start normal simulation
      this.app.startIoTSimulation(shipmentId);
      
      // Wait for shipment to reach breach location
      await this.waitForLocation(shipmentId, breachConfig.location);
      
      // Force temperature breach
      setTimeout(() => {
        this.app.addTemperatureReading(shipmentId, {
          temperature: breachConfig.temperature,
          humidity: 45 + Math.random() * 20,
          timestamp: new Date(),
          sensorId: `TEMP-${shipmentId}`,
          location: breachConfig.location,
          transport: 'plane'
        });
        
        console.log(`   ⚠️ Temperature breach injected: ${breachConfig.temperature}°C`);
      }, 1000);
    }
  
    // Simulate logistics delays
    async simulateLogisticsDelay(shipmentId, delayConfig) {
      console.log(`   ⏰ Simulating ${delayConfig.delayHours}h delay at ${delayConfig.location}`);
      
      this.app.startIoTSimulation(shipmentId);
      
      await this.waitForLocation(shipmentId, delayConfig.location);
      
      // Generate delay alert
      const alert = {
        type: 'warning',
        message: `⏰ Shipment delayed ${delayConfig.delayHours} hours at ${delayConfig.location}. Reason: ${delayConfig.reason}`,
        shipmentId,
        timestamp: new Date(),
        severity: 'MEDIUM',
        stakeholder: 'logistics',
        location: delayConfig.location
      };
      
      this.app.setAlerts(prev => [alert, ...prev]);
    }
  
    // Simulate compliance issues
    async simulateComplianceIssue(shipmentId, complianceConfig) {
      console.log(`   📋 Simulating ${complianceConfig.type.toUpperCase()} compliance issue`);
      
      this.app.startIoTSimulation(shipmentId);
      
      // Update compliance status
      this.app.setShipments(prev => prev.map(s => 
        s.id === shipmentId ? {
          ...s,
          compliance: {
            ...s.compliance,
            [complianceConfig.type]: false
          }
        } : s
      ));
      
      // Generate compliance alert
      const alert = {
        type: 'danger',
        message: `📋 Compliance violation: ${complianceConfig.violation}`,
        shipmentId,
        timestamp: new Date(),
        severity: 'CRITICAL',
        stakeholder: 'compliance',
        location: 'System Check'
      };
      
      this.app.setAlerts(prev => [alert, ...prev]);
      
      // Force compromised status
      setTimeout(() => {
        this.app.updateShipmentStatus(shipmentId, 'Compromised');
      }, 5000);
    }
  
    // Simulate rapid alert generation
    async simulateRapidAlerts(shipmentId) {
      console.log("   🚨 Simulating rapid alert generation scenario");
      
      this.app.startIoTSimulation(shipmentId);
      
      // Generate multiple alerts in quick succession
      const alertTypes = [
        { type: 'warning', message: '⚠️ Sensor calibration drift detected', severity: 'MEDIUM' },
        { type: 'danger', message: '🌡️ Temperature approaching critical threshold', severity: 'HIGH' },
        { type: 'danger', message: '📶 Weak cellular signal affecting data transmission', severity: 'MEDIUM' },
        { type: 'danger', message: '🔋 Multiple sensors showing battery degradation', severity: 'HIGH' },
        { type: 'danger', message: '❄️ Cooling system performance declining', severity: 'CRITICAL' }
      ];
      
      for (let i = 0; i < alertTypes.length; i++) {
        setTimeout(() => {
          const alert = {
            ...alertTypes[i],
            shipmentId,
            timestamp: new Date(),
            stakeholder: 'iot',
            location: 'Transit Hub'
          };
          
          this.app.setAlerts(prev => [alert, ...prev]);
        }, (i + 1) * 2000);
      }
    }
  
    // Execute stress test with multiple concurrent shipments
    async executeStressTest(testCase) {
      console.log(`   🏋️ Executing stress test with ${testCase.shipments.length} concurrent shipments`);
      
      const shipmentIds = [];
      const startTime = Date.now();
      
      // Create all shipments
      for (const shipmentData of testCase.shipments) {
        const shipment = this.app.createShipment(shipmentData);
        shipmentIds.push(shipment.id);
        
        // Start simulation with slight delay to stagger
        setTimeout(() => {
          this.app.startIoTSimulation(shipment.id);
        }, Math.random() * 3000);
      }
      
      // Wait for all shipments to complete
      await Promise.all(shipmentIds.map(id => 
        this.waitForShipmentCompletion(id, 45000)
      ));
      
      const duration = Date.now() - startTime;
      const completedShipments = shipmentIds.map(id => 
        this.app.shipments.find(s => s.id === id)
      ).filter(s => s && (s.status === 'Delivered' || s.status === 'Compromised'));
      
      const success = completedShipments.length === shipmentIds.length;
      
      console.log(`   ${success ? '✅' : '❌'} Stress test ${success ? 'PASSED' : 'FAILED'}`);
      console.log(`   📊 ${completedShipments.length}/${shipmentIds.length} shipments completed`);
      
      return {
        success,
        shipmentsCreated: shipmentIds.length,
        shipmentsCompleted: completedShipments.length,
        duration,
        totalAlerts: this.app.alerts.filter(a => shipmentIds.includes(a.shipmentId)).length
      };
    }
  
    // Wait for shipment to reach specific location
    async waitForLocation(shipmentId, targetLocation) {
      return new Promise((resolve) => {
        const checkLocation = () => {
          const shipment = this.app.shipments.find(s => s.id === shipmentId);
          if (shipment && shipment.currentLocation && 
              shipment.currentLocation.includes(targetLocation.split(',')[0])) {
            resolve();
          } else {
            setTimeout(checkLocation, 500);
          }
        };
        checkLocation();
      });
    }
  
    // Wait for shipment completion
    async waitForShipmentCompletion(shipmentId, timeout = 30000) {
      return new Promise((resolve, reject) => {
        const startTime = Date.now();
        
        const checkCompletion = () => {
          const shipment = this.app.shipments.find(s => s.id === shipmentId);
          
          if (shipment && (shipment.status === 'Delivered' || shipment.status === 'Compromised')) {
            resolve(shipment);
          } else if (Date.now() - startTime > timeout) {
            reject(new Error(`Timeout waiting for shipment ${shipmentId} completion`));
          } else {
            setTimeout(checkCompletion, 1000);
          }
        };
        
        checkCompletion();
      });
    }
  
    // Validate test results
    validateTestResult(shipment, expectedOutcome) {
      if (!shipment) return false;
      
      switch (expectedOutcome) {
        case 'delivered':
          return shipment.status === 'Delivered';
        case 'compromised':
          return shipment.status === 'Compromised';
        case 'in_transit':
          return shipment.status === 'InTransit';
        default:
          return false;
      }
    }
  
    // Generate comprehensive test report
    generateTestReport() {
      const totalTests = this.testResults.length;
      const passedTests = this.testResults.filter(r => r.result.success).length;
      const failedTests = totalTests - passedTests;
      const totalDuration = Date.now() - this.testStartTime.getTime();
  
      console.log("\n" + "=".repeat(60));
      console.log("📊 CLINICAL LOGISTICS TEST REPORT");
      console.log("=".repeat(60));
      console.log(`🕐 Test Duration: ${Math.round(totalDuration / 1000)}s`);
      console.log(`📈 Total Tests: ${totalTests}`);
      console.log(`✅ Passed: ${passedTests} (${Math.round(passedTests/totalTests*100)}%)`);
      console.log(`❌ Failed: ${failedTests} (${Math.round(failedTests/totalTests*100)}%)`);
      console.log(`📦 Total Shipments Created: ${this.app.shipments.length}`);
      console.log(`🚨 Total Alerts Generated: ${this.app.alerts.length}`);
      
      // Group results by test suite
      const suiteResults = {};
      this.testResults.forEach(result => {
        if (!suiteResults[result.suite]) {
          suiteResults[result.suite] = { passed: 0, failed: 0, total: 0 };
        }
        suiteResults[result.suite].total++;
        if (result.result.success) {
          suiteResults[result.suite].passed++;
        } else {
          suiteResults[result.suite].failed++;
        }
      });
  
      console.log("\n📋 Test Suite Breakdown:");
      console.log("-".repeat(40));
      Object.entries(suiteResults).forEach(([suite, stats]) => {
        const passRate = Math.round(stats.passed / stats.total * 100);
        console.log(`${suite}: ${stats.passed}/${stats.total} (${passRate}%)`);
      });
  
      // Alert analysis
      const criticalAlerts = this.app.alerts.filter(a => a.severity === 'CRITICAL').length;
      const highAlerts = this.app.alerts.filter(a => a.severity === 'HIGH').length;
      
      console.log("\n🚨 Alert Analysis:");
      console.log("-".repeat(20));
      console.log(`Critical: ${criticalAlerts}`);
      console.log(`High: ${highAlerts}`);
      console.log(`Total: ${this.app.alerts.length}`);
  
      // Performance metrics
      const avgTestDuration = this.testResults.reduce((sum, r) => sum + (r.result.duration || 0), 0) / totalTests;
      console.log(`\n⚡ Avg Test Duration: ${Math.round(avgTestDuration)}ms`);
      
      // Compliance analysis
      const deliveredShipments = this.app.shipments.filter(s => s.status === 'Delivered');
      const compromisedShipments = this.app.shipments.filter(s => s.status === 'Compromised');
      const complianceRate = deliveredShipments.length / (deliveredShipments.length + compromisedShipments.length) * 100;
      
      console.log(`📊 Overall Compliance Rate: ${Math.round(complianceRate)}%`);
      
      console.log("\n" + "=".repeat(60));
      
      return {
        summary: {
          totalTests,
          passedTests,
          failedTests,
          passRate: Math.round(passedTests/totalTests*100),
          totalDuration: Math.round(totalDuration / 1000),
          complianceRate: Math.round(complianceRate)
        },
        suiteResults,
        detailedResults: this.testResults
      };
    }
  
    // Utility methods
    delay(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    }
  
    // Quick test method for individual scenarios
    async runQuickTest(scenarioType, testIndex = 0) {
      console.log(`🚀 Running quick test: ${scenarioType}[${testIndex}]`);
      
      const scenarios = this.testScenarios[scenarioType];
      if (!scenarios || !scenarios[testIndex]) {
        console.error(`❌ Test scenario not found: ${scenarioType}[${testIndex}]`);
        return;
      }
      
      const testCase = scenarios[testIndex];
      const result = await this.executeTestCase(testCase);
      
      console.log("\n📋 Quick Test Result:");
      console.log(`Test: ${testCase.name}`);
      console.log(`Result: ${result.success ? '✅ PASSED' : '❌ FAILED'}`);
      console.log(`Duration: ${result.duration}ms`);
      
      return result;
    }
  
    // Reset test environment
    resetTestEnvironment() {
      console.log("🔄 Resetting test environment...");
      this.app.setShipments([]);
      this.app.setAlerts([]);
      this.app.setActiveShipment(null);
      this.app.setConnectedDevices(0);
      this.testResults = [];
      console.log("✅ Test environment reset complete");
    }
  }
  
  // Usage Instructions and Integration
  const INTEGRATION_INSTRUCTIONS = `
  // Integration Instructions for Clinical Logistics PoC
  // =====================================================
  
  // 1. Add this script to your main React component by importing:
  import { LogisticsTestSimulator } from './logistics-test-simulator.js';
  
  // 2. Initialize the test simulator in your component:
  const testSimulator = useRef(null);
  
  useEffect(() => {
    // Initialize simulator with access to your app's state setters
    testSimulator.current = new LogisticsTestSimulator({
      createShipment,
      startIoTSimulation,
      updateShipmentStatus,
      addTemperatureReading,
      addLocationUpdate,
      addCustodyChange,
      setShipments,
      setAlerts,
      setActiveShipment,
      setConnectedDevices,
      shipments,
      alerts
    });
  }, []);
  
  // 3. Add test control buttons to your UI:
  <div className="flex space-x-2">
    <button onClick={() => testSimulator.current?.runAllTests()}>
      Run All Tests
    </button>
    <button onClick={() => testSimulator.current?.runQuickTest('temperatureBreaches', 0)}>
      Test Temperature Breach
    </button>
    <button onClick={() => testSimulator.current?.resetTestEnvironment()}>
      Reset Environment
    </button>
  </div>
  
  // 4. Available test commands:
  // - runAllTests(): Execute complete test suite
  // - runQuickTest(scenario, index): Run specific test
  // - resetTestEnvironment(): Clear all data
  `;
  
  // Export the simulator class and example scenarios
  const EXAMPLE_USAGE = `
  // Example Usage Scenarios
  // =======================
  
  // 1. Run full test suite
  await testSimulator.runAllTests();
  
  // 2. Run specific test categories
  await testSimulator.runTestSuite('Temperature Breaches', testSimulator.testScenarios.temperatureBreaches);
  
  // 3. Run individual tests
  await testSimulator.runQuickTest('deviceFailures', 0); // GPS failure test
  await testSimulator.runQuickTest('temperatureBreaches', 1); // Critical temp failure
  await testSimulator.runQuickTest('complianceTests', 0); // GDPR violation
  
  // 4. Custom test execution
  const customTest = {
    name: "Custom Extreme Cold Test",
    description: "Test handling of extreme ultra-cold temperatures",
    shipment: {
      product: 'Experimental mRNA Therapy',
      quantity: 100,
      manufacturer: 'Research Lab',
      origin: 'Boston, USA',
      destination: 'Research Hospital Mumbai',
      tempRange: { min: -196, max: -190 }, // Liquid nitrogen temperatures
      priority: 'critical'
    },
    expectedOutcome: 'delivered',
    simulateBreaches: false
  };
  
  await testSimulator.executeTestCase(customTest);
  `;
  
  // Test scenario templates for easy customization
  const TEST_SCENARIO_TEMPLATES = {
    
    // Template for temperature breach testing
    temperatureBreachTemplate: {
      name: "Custom Temperature Breach",
      description: "Template for testing temperature excursions",
      shipment: {
        product: 'TEST_PRODUCT',
        quantity: 1000,
        manufacturer: 'TEST_MANUFACTURER',
        origin: 'TEST_ORIGIN',
        destination: 'TEST_DESTINATION', 
        tempRange: { min: 2, max: 8 },
        priority: 'high'
      },
      expectedOutcome: 'compromised',
      simulateBreaches: true,
      breachScenario: {
        location: 'TEST_LOCATION',
        temperature: 15.0, // Outside safe range
        duration: 30,
        severity: 'CRITICAL'
      }
    },
  
    // Template for device failure testing
    deviceFailureTemplate: {
      name: "Custom Device Failure",
      description: "Template for testing IoT device failures",
      shipment: {
        product: 'TEST_PRODUCT',
        quantity: 500,
        manufacturer: 'TEST_MANUFACTURER',
        origin: 'TEST_ORIGIN',
        destination: 'TEST_DESTINATION',
        tempRange: { min: 2, max: 8 },
        priority: 'medium'
      },
      expectedOutcome: 'delivered',
      deviceFailure: {
        device: 'gps', // or 'temperature', 'humidity'
        failurePoint: 'TEST_FAILURE_LOCATION',
        recoveryPoint: 'TEST_RECOVERY_LOCATION'
      }
    },
  
    // Template for compliance testing
    complianceTemplate: {
      name: "Custom Compliance Test",
      description: "Template for testing regulatory compliance",
      shipment: {
        product: 'TEST_PRODUCT',
        quantity: 100,
        manufacturer: 'TEST_MANUFACTURER',
        origin: 'TEST_ORIGIN',
        destination: 'TEST_DESTINATION',
        tempRange: { min: 2, max: 8 },
        priority: 'critical'
      },
      expectedOutcome: 'compromised',
      complianceIssue: {
        type: 'fda', // or 'gdpr', 'gmp', 'coldChain'
        violation: 'TEST_VIOLATION_DESCRIPTION'
      }
    }
  };
  
  // Advanced test utilities
  class TestUtilities {
    
    // Generate realistic pharmaceutical products for testing
    static generateTestProducts() {
      return [
        {
          name: 'mRNA COVID-19 Vaccine',
          tempRange: { min: 2, max: 8 },
          priority: 'high',
          manufacturer: 'Pfizer-BioNTech'
        },
        {
          name: 'CAR-T Cell Therapy',
          tempRange: { min: -80, max: -60 },
          priority: 'critical',
          manufacturer: 'Novartis'
        },
        {
          name: 'Insulin Pen Injectors',
          tempRange: { min: 2, max: 8 },
          priority: 'medium',
          manufacturer: 'Novo Nordisk'
        },
        {
          name: 'Monoclonal Antibodies',
          tempRange: { min: 2, max: 8 },
          priority: 'high',
          manufacturer: 'Roche'
        },
        {
          name: 'Gene Therapy Vector',
          tempRange: { min: -20, max: -15 },
          priority: 'critical',
          manufacturer: 'Bluebird Bio'
        }
      ];
    }
  
    // Generate realistic shipping routes
    static generateTestRoutes() {
      return [
        {
          origin: 'Berlin, Germany',
          destination: 'Apollo Hospital Mumbai',
          hubs: ['Frankfurt', 'Dubai'],
          riskProfile: 'medium'
        },
        {
          origin: 'Boston, USA',
          destination: 'AIIMS Delhi',
          hubs: ['JFK New York', 'Dubai'],
          riskProfile: 'high'
        },
        {
          origin: 'Basel, Switzerland',
          destination: 'Fortis Hospital Bangalore',
          hubs: ['Zurich', 'Dubai'],
          riskProfile: 'low'
        },
        {
          origin: 'Copenhagen, Denmark',
          destination: 'Max Hospital Chennai',
          hubs: ['Frankfurt', 'Dubai'],
          riskProfile: 'medium'
        }
      ];
    }
  
    // Generate edge case scenarios
    static generateEdgeCases() {
      return [
        {
          scenario: 'extreme_temperature',
          description: 'Test handling of extreme temperature requirements',
          modifications: { tempRange: { min: -196, max: -180 } }
        },
        {
          scenario: 'zero_quantity',
          description: 'Test handling of zero or invalid quantities',
          modifications: { quantity: 0 }
        },
        {
          scenario: 'invalid_locations',
          description: 'Test handling of invalid or missing location data',
          modifications: { origin: '', destination: 'Invalid Location XYZ' }
        },
        {
          scenario: 'special_characters',
          description: 'Test handling of special characters in product names',
          modifications: { product: 'Test Product™ with Special Chars @#$%' }
        },
        {
          scenario: 'very_long_names',
          description: 'Test handling of very long product and manufacturer names',
          modifications: { 
            product: 'A'.repeat(200),
            manufacturer: 'B'.repeat(150)
          }
        }
      ];
    }
  
    // Performance benchmarking utilities
    static createPerformanceTest(shipmentCount = 10) {
      return {
        name: `Performance Test - ${shipmentCount} Shipments`,
        description: `Benchmark system performance with ${shipmentCount} concurrent shipments`,
        testType: 'performance',
        shipmentCount,
        metrics: {
          creationTime: 0,
          simulationTime: 0,
          memoryUsage: 0,
          alertProcessingTime: 0
        }
      };
    }
  }
  
  // Automated regression test suite
  class RegressionTestSuite {
    constructor(simulator) {
      this.simulator = simulator;
      this.baselineMetrics = null;
    }
  
    // Establish performance baseline
    async establishBaseline() {
      console.log("📊 Establishing performance baseline...");
      
      this.simulator.resetTestEnvironment();
      const startTime = Date.now();
      
      // Run standard test suite
      await this.simulator.runTestSuite('Normal Operations', 
        this.simulator.testScenarios.normalOperations);
      
      this.baselineMetrics = {
        executionTime: Date.now() - startTime,
        shipmentCount: this.simulator.app.shipments.length,
        alertCount: this.simulator.app.alerts.length,
        timestamp: new Date()
      };
      
      console.log("✅ Baseline established:", this.baselineMetrics);
      return this.baselineMetrics;
    }
  
    // Run regression tests against baseline
    async runRegressionTests() {
      if (!this.baselineMetrics) {
        console.log("⚠️ No baseline found, establishing baseline first...");
        await this.establishBaseline();
      }
  
      console.log("🔄 Running regression tests against baseline...");
      
      this.simulator.resetTestEnvironment();
      const startTime = Date.now();
      
      await this.simulator.runTestSuite('Normal Operations', 
        this.simulator.testScenarios.normalOperations);
      
      const currentMetrics = {
        executionTime: Date.now() - startTime,
        shipmentCount: this.simulator.app.shipments.length,
        alertCount: this.simulator.app.alerts.length,
        timestamp: new Date()
      };
  
      // Compare against baseline
      const performance = {
        executionTimeDelta: currentMetrics.executionTime - this.baselineMetrics.executionTime,
        shipmentCountDelta: currentMetrics.shipmentCount - this.baselineMetrics.shipmentCount,
        alertCountDelta: currentMetrics.alertCount - this.baselineMetrics.alertCount
      };
  
      console.log("\n📈 Regression Test Results:");
      console.log("-".repeat(30));
      console.log(`Execution Time: ${currentMetrics.executionTime}ms (${performance.executionTimeDelta > 0 ? '+' : ''}${performance.executionTimeDelta}ms vs baseline)`);
      console.log(`Shipments Created: ${currentMetrics.shipmentCount} (${performance.shipmentCountDelta > 0 ? '+' : ''}${performance.shipmentCountDelta} vs baseline)`);
      console.log(`Alerts Generated: ${currentMetrics.alertCount} (${performance.alertCountDelta > 0 ? '+' : ''}${performance.alertCountDelta} vs baseline)`);
  
      const regressionDetected = Math.abs(performance.executionTimeDelta) > 5000 || // 5s difference
                                Math.abs(performance.shipmentCountDelta) > 0 ||
                                Math.abs(performance.alertCountDelta) > 5;
  
      console.log(`\n${regressionDetected ? '⚠️ REGRESSION DETECTED' : '✅ NO REGRESSION'}`);
      
      return {
        baseline: this.baselineMetrics,
        current: currentMetrics,
        performance,
        regressionDetected
      };
    }
  }
  
  // Export everything for integration
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      LogisticsTestSimulator,
      TestUtilities,
      RegressionTestSuite,
      TEST_SCENARIO_TEMPLATES,
      INTEGRATION_INSTRUCTIONS,
      EXAMPLE_USAGE
    };
  } else if (typeof window !== 'undefined') {
    // Browser environment
    window.LogisticsTestSimulator = LogisticsTestSimulator;
    window.TestUtilities = TestUtilities;
    window.RegressionTestSuite = RegressionTestSuite;
    window.TEST_SCENARIO_TEMPLATES = TEST_SCENARIO_TEMPLATES;
  }
  
  // Example integration component for React
  const TestControlPanel = ({ logisticsApp }) => {
    const [testSimulator, setTestSimulator] = useState(null);
    const [isRunningTests, setIsRunningTests] = useState(false);
    const [testResults, setTestResults] = useState(null);
  
    useEffect(() => {
      const simulator = new LogisticsTestSimulator(logisticsApp);
      setTestSimulator(simulator);
    }, [logisticsApp]);
  
    const runFullTestSuite = async () => {
      if (!testSimulator || isRunningTests) return;
      
      setIsRunningTests(true);
      try {
        const results = await testSimulator.runAllTests();
        setTestResults(results);
      } catch (error) {
        console.error('Test execution failed:', error);
      } finally {
        setIsRunningTests(false);
      }
    };
  
    const runQuickTest = async (scenario, index) => {
      if (!testSimulator || isRunningTests) return;
      
      setIsRunningTests(true);
      try {
        await testSimulator.runQuickTest(scenario, index);
      } finally {
        setIsRunningTests(false);
      }
    };
  
    return (
      <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center">
          <Activity className="h-5 w-5 mr-2" />
          Test Automation Console
        </h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button
            onClick={runFullTestSuite}
            disabled={isRunningTests}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
          >
            {isRunningTests ? '🔄 Running...' : '🧪 Run All Tests'}
          </button>
          
          <button
            onClick={() => runQuickTest('temperatureBreaches', 0)}
            disabled={isRunningTests}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 text-sm"
          >
            🌡️ Temp Breach
          </button>
          
          <button
            onClick={() => runQuickTest('deviceFailures', 0)}
            disabled={isRunningTests}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 disabled:opacity-50 text-sm"
          >
            📱 Device Failure
          </button>
          
          <button
            onClick={() => testSimulator?.resetTestEnvironment()}
            disabled={isRunningTests}
            className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50 text-sm"
          >
            🔄 Reset
          </button>
        </div>
  
        {testResults && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="font-semibold mb-2">Latest Test Results</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Total Tests:</span>
                <span className="font-bold ml-2">{testResults.summary.totalTests}</span>
              </div>
              <div>
                <span className="text-gray-600">Pass Rate:</span>
                <span className="font-bold ml-2 text-green-600">{testResults.summary.passRate}%</span>
              </div>
              <div>
                <span className="text-gray-600">Duration:</span>
                <span className="font-bold ml-2">{testResults.summary.totalDuration}s</span>
              </div>
              <div>
                <span className="text-gray-600">Compliance:</span>
                <span className="font-bold ml-2 text-blue-600">{testResults.summary.complianceRate}%</span>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };
  
  // Advanced monitoring and alerting for test execution
  class TestMonitor {
    constructor() {
      this.testMetrics = [];
      this.alertThresholds = {
        maxExecutionTime: 60000, // 60 seconds
        maxFailureRate: 0.1, // 10%
        maxMemoryUsage: 100 * 1024 * 1024 // 100MB
      };
    }
  
    startMonitoring(testName) {
      const metric = {
        testName,
        startTime: Date.now(),
        memoryStart: this.getMemoryUsage(),
        status: 'running'
      };
      
      this.testMetrics.push(metric);
      return metric;
    }
  
    endMonitoring(testName, success) {
      const metric = this.testMetrics.find(m => m.testName === testName && m.status === 'running');
      if (metric) {
        metric.endTime = Date.now();
        metric.duration = metric.endTime - metric.startTime;
        metric.memoryEnd = this.getMemoryUsage();
        metric.memoryDelta = metric.memoryEnd - metric.memoryStart;
        metric.status = success ? 'passed' : 'failed';
        
        this.checkThresholds(metric);
      }
    }
  
    checkThresholds(metric) {
      const warnings = [];
      
      if (metric.duration > this.alertThresholds.maxExecutionTime) {
        warnings.push(`⚠️ Test execution time exceeded threshold: ${metric.duration}ms`);
      }
      
      if (metric.memoryDelta > this.alertThresholds.maxMemoryUsage) {
        warnings.push(`⚠️ Memory usage exceeded threshold: ${metric.memoryDelta} bytes`);
      }
      
      warnings.forEach(warning => console.warn(warning));
    }
  
    getMemoryUsage() {
      if (typeof performance !== 'undefined' && performance.memory) {
        return performance.memory.usedJSHeapSize;
      }
      return 0;
    }
  
    generateMonitoringReport() {
      const totalTests = this.testMetrics.length;
      const passedTests = this.testMetrics.filter(m => m.status === 'passed').length;
      const avgDuration = this.testMetrics.reduce((sum, m) => sum + (m.duration || 0), 0) / totalTests;
      
      console.log("\n📊 Test Monitoring Report:");
      console.log(`Total Tests Monitored: ${totalTests}`);
      console.log(`Pass Rate: ${Math.round(passedTests/totalTests*100)}%`);
      console.log(`Average Duration: ${Math.round(avgDuration)}ms`);
      
      return {
        totalTests,
        passedTests,
        avgDuration,
        metrics: this.testMetrics
      };
    }
  }
  
  // Export test monitor
  if (typeof module !== 'undefined' && module.exports) {
    module.exports.TestMonitor = TestMonitor;
    module.exports.TestControlPanel = TestControlPanel;
  } else if (typeof window !== 'undefined') {
    window.TestMonitor = TestMonitor;
    window.TestControlPanel = TestControlPanel;
  }
  
  console.log("🎯 Clinical Logistics Test Simulator loaded successfully!");
  console.log("📖 Use INTEGRATION_INSTRUCTIONS for setup guide");
  console.log("🚀 Use EXAMPLE_USAGE for quick start examples");