import { INodeType, INodeTypeDescription, NodeConnectionType, IExecuteFunctions, INodeExecutionData, NodeOperationError, IDataObject } from 'n8n-workflow';
import { firebaseOperations, firebaseFields } from './FirebaseDescription';
import * as admin from 'firebase-admin';
import { getAuth } from 'firebase-admin/auth';
import { firebaseConnectionManager } from './tools/FirebaseConnectionManager';

export class Firebase implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Firebase',
		name: 'firebase',
		icon: 'file:firebase.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with Firebase Admin SDK',
		defaults: {
			name: 'Firebase',
		},
		inputs: [NodeConnectionType.Main],
		outputs: [NodeConnectionType.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'firebaseApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Authentication',
						value: 'auth',
					},
				],
				default: 'auth',
			},

			...firebaseOperations,
			...firebaseFields,
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		// Get Firebase credentials
		const credentials = await this.getCredentials('firebaseApi');
		
		// Initialize Firebase Admin SDK using FirebaseConnectionManager
		let app: admin.app.App;
		
		try {
			// Parse service account JSON from credentials
			let serviceAccountData: IDataObject;
			try {
				serviceAccountData = JSON.parse(credentials.serviceAccountJson as string);
			} catch (parseError) {
				throw new NodeOperationError(
					this.getNode(), 
					`Invalid service account JSON format: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`
				);
			}
			
			// Validate provided credentials
			const validationError = firebaseConnectionManager.validateCredentials(serviceAccountData);
			if (validationError) {
				throw new NodeOperationError(this.getNode(), validationError);
			}
			
			// Get/Init Firebase app
			app = firebaseConnectionManager.getOrInitApp(serviceAccountData);
		} catch (error) {
			if (error instanceof NodeOperationError) {
				throw error;
			}
			throw new NodeOperationError(
				this.getNode(), 
				`Failed to initialize Firebase: ${error instanceof Error ? error.message : 'Unknown error'}`
			);
		}

		const auth = getAuth(app);

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;

				if (resource === 'auth') {
					let result: any;

					switch (operation) {
						case 'verifyIdToken':
							const idToken = this.getNodeParameter('idToken', i) as string;
							result = await auth.verifyIdToken(idToken);
							break;

						case 'getUser':
							const uid = this.getNodeParameter('uid', i) as string;
							result = await auth.getUser(uid);
							break;

						case 'listUsers':
							const maxResults = this.getNodeParameter('maxResults', i, 1000) as number;
							const nextPageToken = this.getNodeParameter('nextPageToken', i, '') as string;
							
							if (nextPageToken) {
								result = await auth.listUsers(maxResults, nextPageToken);
							} else {
								result = await auth.listUsers(maxResults);
							}
							break;

						case 'createUser':
							const createUserData: admin.auth.CreateRequest = {};
							const email = this.getNodeParameter('email', i, '') as string;
							const password = this.getNodeParameter('password', i, '') as string;
							const displayName = this.getNodeParameter('displayName', i, '') as string;
							const phoneNumber = this.getNodeParameter('phoneNumber', i, '') as string;
							const emailVerified = this.getNodeParameter('emailVerified', i, false) as boolean;
							const disabled = this.getNodeParameter('disabled', i, false) as boolean;

							if (email) createUserData.email = email;
							if (password) createUserData.password = password;
							if (displayName) createUserData.displayName = displayName;
							if (phoneNumber) createUserData.phoneNumber = phoneNumber;
							if (emailVerified !== undefined) createUserData.emailVerified = emailVerified;
							if (disabled !== undefined) createUserData.disabled = disabled;

							result = await auth.createUser(createUserData);
							break;

						case 'updateUser':
							const updateUid = this.getNodeParameter('uid', i) as string;
							const updateUserData: admin.auth.UpdateRequest = {};
							const updateEmail = this.getNodeParameter('email', i, '') as string;
							const updateDisplayName = this.getNodeParameter('displayName', i, '') as string;
							const updatePhoneNumber = this.getNodeParameter('phoneNumber', i, '') as string;
							const updateEmailVerified = this.getNodeParameter('emailVerified', i, null) as boolean;
							const updateDisabled = this.getNodeParameter('disabled', i, null) as boolean;

							if (updateEmail) updateUserData.email = updateEmail;
							if (updateDisplayName) updateUserData.displayName = updateDisplayName;
							if (updatePhoneNumber) updateUserData.phoneNumber = updatePhoneNumber;
							if (updateEmailVerified) updateUserData.emailVerified = updateEmailVerified;
							if (updateDisabled) updateUserData.disabled = updateDisabled;

							result = await auth.updateUser(updateUid, updateUserData);
							break;

						case 'deleteUser':
							const deleteUid = this.getNodeParameter('uid', i) as string;
							await auth.deleteUser(deleteUid);
							result = { success: true, message: `User ${deleteUid} deleted successfully` };
							break;

						case 'createCustomToken':
							const customTokenUid = this.getNodeParameter('uid', i) as string;
							const customClaimsParam = this.getNodeParameter('customClaims', i, '{}') as string;
							
							let customClaims: object = {};
							if (customClaimsParam && customClaimsParam !== '{}') {
								try {
									customClaims = JSON.parse(customClaimsParam);
								} catch (parseError) {
									throw new NodeOperationError(
										this.getNode(),
										`Invalid custom claims JSON format: ${parseError instanceof Error ? parseError.message : 'Unknown error'}`
									);
								}
							}
							
							const customToken = await auth.createCustomToken(customTokenUid, customClaims);
							result = {
								customToken,
								uid: customTokenUid,
								customClaims,
								message: `Custom token created successfully for user ${customTokenUid}`
							};
							break;

						default:
							throw new NodeOperationError(this.getNode(), `Operation ${operation} not supported`);
					}

					// Transform result to format suitable for n8n
					const processedResult = Firebase.processFirebaseResult(result, operation);
					
					returnData.push({
						json: processedResult,
						pairedItem: { item: i },
					});
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: {
							error: error instanceof Error ? error.message : 'Unknown error occurred',
						},
						pairedItem: { item: i },
					});
					continue;
				}
				throw error;
			}
		}

		return [returnData];
	}

	static processFirebaseResult(result: any, operation: string): any {
		if (result && typeof result === 'object') {
			
			const cleanResult = { ...result };
			
			
			delete cleanResult.metadata;
			delete cleanResult.providerData;
			
			
			if (cleanResult.creationTime) {
				cleanResult.creationTime = cleanResult.creationTime.toDate ? 
					cleanResult.creationTime.toDate().toISOString() : 
					cleanResult.creationTime;
			}
			
			if (cleanResult.lastSignInTime) {
				cleanResult.lastSignInTime = cleanResult.lastSignInTime.toDate ? 
					cleanResult.lastSignInTime.toDate().toISOString() : 
					cleanResult.lastSignInTime;
			}

			
			if (operation === 'listUsers' && cleanResult.users) {
				cleanResult.users = cleanResult.users.map((user: any) => {
					const cleanUser = { ...user };
					delete cleanUser.metadata;
					delete cleanUser.providerData;
					
					if (cleanUser.creationTime) {
						cleanUser.creationTime = cleanUser.creationTime.toDate ? 
							cleanUser.creationTime.toDate().toISOString() : 
							cleanUser.creationTime;
					}
					
					if (cleanUser.lastSignInTime) {
						cleanUser.lastSignInTime = cleanUser.lastSignInTime.toDate ? 
							cleanUser.lastSignInTime.toDate().toISOString() : 
							cleanUser.lastSignInTime;
					}
					
					return cleanUser;
				});
			}

			return cleanResult;
		}

		return result;
	}
}
