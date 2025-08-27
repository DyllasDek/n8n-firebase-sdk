import {
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class FirebaseApi implements ICredentialType {
	name = 'firebaseApi';
	displayName = 'Firebase API';
	documentationUrl = 'https://firebase.google.com/docs/admin/setup';
	properties: INodeProperties[] = [
		{
			displayName: 'Service Account JSON',
			name: 'serviceAccountJson',
			type: 'string',
			typeOptions: {
				password: true,
			},
			default: '',
			description: 'The complete service account JSON object as a string. Must include type, project_id, private_key, and client_email.',
			placeholder: '{"type": "service_account", "project_id": "your-project-id", "private_key": "-----BEGIN PRIVATE KEY-----...", "client_email": "firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com"}',
			required: true,
		}
	];
}
