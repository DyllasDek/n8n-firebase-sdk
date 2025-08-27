import * as admin from 'firebase-admin';
import { cert, getApp, initializeApp } from 'firebase-admin/app';
import { IDataObject } from 'n8n-workflow';

/**
 * Service class to handle Firebase application management and connections
 */
export class FirebaseConnectionManager {
	// Cache for Firebase app instances to prevent duplicates
	private firebaseApps: Record<string, admin.app.App> = {};

	/**
	 * Initializes a Firebase app based on provided credentials
	 * 
	 * @param credentials - The Firebase credentials object containing service account JSON
	 * @returns Initialized Firebase App instance
	 */
	public initApp(credentials: IDataObject): admin.app.App {
		// Check if credentials contain service account JSON
		if (!credentials.type || credentials.type !== 'service_account') {
			throw new Error('Invalid credentials format. Expected service account JSON with type: "service_account"');
		}
		
		if (!credentials.project_id) {
			throw new Error('Firebase project ID is missing. Please check your credential configuration.');
		}
		
		const projectId = credentials.project_id as string;

		// Check if app already exists
		try {
			return getApp(projectId) as admin.app.App;
		} catch {
			// App doesn't exist, initialize it
		}

		const appConfig: admin.AppOptions = { projectId };

		// Set up authentication using service account JSON
		try {
			// Validate that the service account JSON has required fields
			if (!credentials.private_key || !credentials.client_email) {
				throw new Error('Service account JSON is missing required fields (private_key or client_email). Please provide a valid service account key file.');
			}
			
			// Create credential from service account JSON
			appConfig.credential = cert({
				projectId: credentials.project_id as string,
				privateKey: (credentials.private_key as string).replace(/\\n/g, '\n'),
				clientEmail: credentials.client_email as string,
			});

			// Initialize the app with the given configuration
			try {
				const app = initializeApp(appConfig, projectId) as admin.app.App;
				
				// Store for later reuse
				this.firebaseApps[projectId] = app;
				
				return app;
			} catch (initError) {
				throw new Error(`Failed to initialize Firebase app: ${(initError as Error).message}`);
			}
		} catch (error) {
			if ((error as Error).message.includes('service account')) {
				throw new Error(`Authentication failed: Invalid service account configuration. Make sure your service account JSON is valid and has the required permissions. Error: ${(error as Error).message}`);
			} else {
				throw new Error(`Firebase authentication error: ${(error as Error).message}`);
			}
		}
	}

	/**
	 * Gets an existing Firebase app instance or initializes a new one
	 * 
	 * @param credentials - The Firebase credentials object containing service account JSON
	 * @returns Firebase App instance
	 */
	public getOrInitApp(credentials: IDataObject): admin.app.App {
		if (!credentials.type || credentials.type !== 'service_account') {
			throw new Error('Invalid credentials format. Expected service account JSON with type: "service_account"');
		}
		
		if (!credentials.project_id) {
			throw new Error('Firebase project ID is required. Please check your credential configuration.');
		}
		
		const projectId = credentials.project_id as string;

		// Check if app already exists in cache
		if (this.firebaseApps[projectId]) {
			return this.firebaseApps[projectId];
		}

		// Check if app already exists globally
		try {
			const existingApp = getApp(projectId) as admin.app.App;
			this.firebaseApps[projectId] = existingApp;
			return existingApp;
		} catch {
			// App doesn't exist, initialize it
		}

		// Initialize new app
		return this.initApp(credentials);
	}

	/**
	 * Cleans up a Firebase app instance
	 * 
	 * @param projectId - Firebase project ID
	 * @returns Promise that resolves when cleanup is complete
	 */
	public async cleanupApp(projectId: string): Promise<void> {
		if (this.firebaseApps[projectId]) {
			try {
				// Cast to access the delete method that exists but is not in the type definition
				await (this.firebaseApps[projectId] as any).delete();
			} catch (error) {
				// Log error but continue with cleanup
				console.error(`Error deleting Firebase app for project: ${projectId}:`, error);
			} finally {
				// Remove from cache even if deletion fails
				delete this.firebaseApps[projectId];
			}
		}
	}

	/**
	 * Validates Firebase credentials and returns helpful error messages
	 * 
	 * @param credentials - Firebase credentials object containing service account JSON
	 * @returns Error message string or null if valid
	 */
	public validateCredentials(credentials: IDataObject): string | null {
		// Check for required fields
		if (!credentials) {
			return 'Firebase credentials are missing. Please check your credential configuration.';
		}
		
		// Check if credentials contain service account JSON
		if (!credentials.type || credentials.type !== 'service_account') {
			return 'Invalid credentials format. Expected service account JSON with type: "service_account"';
		}
		
		if (!credentials.project_id) {
			return 'Firebase project ID is missing. Please check your credential configuration.';
		}
		
		// Check for required service account fields
		if (!credentials.private_key || !credentials.client_email) {
			return 'Service Account JSON is missing required fields (private_key or client_email). Please provide a valid service account key file.';
		}
		
		// All checks passed
		return null;
	}
}

// Export a singleton instance
export const firebaseConnectionManager = new FirebaseConnectionManager();
