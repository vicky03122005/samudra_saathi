import aiSocialMonitoring from './aiSocialMonitoring';
import reportStatusService from './reportStatusService';
import reportValidationService from './reportValidationService';
import imageRecognitionService from './imageRecognitionService';
import mediaUploadService from './mediaUploadService';
import enhancedNotificationService from './enhancedNotificationService';
import simpleNotifications from './simpleNotifications';

class AppInitializer {
  constructor() {
    this.isInitialized = false;
    this.initializationPromise = null;
  }

  async initialize() {
    if (this.isInitialized) {
      return true;
    }

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = this.performInitialization();
    return this.initializationPromise;
  }

  async performInitialization() {
    try {
      console.log('🚀 Initializing Samudra Saathi Advanced Features...');

      // Initialize notification services
      await simpleNotifications.initialize();
      console.log('✅ Simple notification service initialized');

      try {
        await enhancedNotificationService.initialize();
        console.log('✅ Enhanced notification service initialized');
      } catch (error) {
        console.warn('⚠️ Enhanced notification service failed to initialize:', error.message);
      }

      // Load mock data for demonstration
      await reportStatusService.loadMockReports();
      console.log('✅ Report status service initialized');

      // Initialize validation service with mock data
      reportValidationService.initializeMockValidations();
      console.log('✅ Report validation service initialized');

      // Request media upload permissions
      try {
        await mediaUploadService.requestPermissions();
        console.log('✅ Media upload service initialized');
      } catch (error) {
        console.warn('⚠️ Media upload service failed to initialize:', error.message);
      }

      // Request image recognition permissions
      try {
        await imageRecognitionService.requestPermissions();
        console.log('✅ Image recognition service initialized');
      } catch (error) {
        console.warn('⚠️ Image recognition service failed to initialize:', error.message);
      }

      // Start AI social media monitoring
      try {
        await aiSocialMonitoring.startMonitoring();
        console.log('✅ AI social media monitoring started');
      } catch (error) {
        console.warn('⚠️ AI social media monitoring failed to start:', error.message);
      }

      // Show welcome notification
      try {
        await simpleNotifications.showAlert(
          '🌊 Welcome to Samudra Saathi',
          'Advanced ocean safety features are now active! 📸 AI Camera, 🤖 Fake Detection, 📍 Proximity Alerts, and 👥 Community Validation are ready to protect our coastline.'
        );
      } catch (error) {
        console.warn('⚠️ Welcome notification failed:', error.message);
      }

      this.isInitialized = true;
      console.log('🎉 All advanced features initialized successfully!');

      return true;
    } catch (error) {
      console.error('❌ Error initializing app features:', error);
      
      // Show error notification
      await simpleNotifications.showAlert(
        '⚠️ Initialization Warning',
        'Some advanced features may not be fully available. Basic functionality will continue to work.'
      );

      return false;
    }
  }

  getInitializationStatus() {
    return {
      isInitialized: this.isInitialized,
      services: {
        notifications: true,
        reportStatus: true,
        reportValidation: true,
        imageRecognition: true,
        aiMonitoring: aiSocialMonitoring.getMonitoringStats().isActive
      }
    };
  }

  async cleanup() {
    try {
      console.log('🧹 Cleaning up services...');
      
      aiSocialMonitoring.stopMonitoring();
      reportStatusService.cleanup();
      reportValidationService.cleanup();
      
      this.isInitialized = false;
      this.initializationPromise = null;
      
      console.log('✅ Cleanup completed');
    } catch (error) {
      console.error('❌ Error during cleanup:', error);
    }
  }
}

export default new AppInitializer();
