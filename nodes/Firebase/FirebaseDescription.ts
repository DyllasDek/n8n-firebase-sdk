import { INodeProperties } from 'n8n-workflow';

// Operations for Authentication resource
export const firebaseOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['auth'],
			},
		},
		options: [
			{
				name: 'Create Custom Token',
				value: 'createCustomToken',
				description: 'Create a custom token for a user',
				action: 'Create a custom token for a user',
			},
			{
				name: 'Create User',
				value: 'createUser',
				description: 'Create a new user in Firebase Auth',
				action: 'Create a new user in firebase auth',
			},
			{
				name: 'Delete User',
				value: 'deleteUser',
				description: 'Delete a user from Firebase Auth',
				action: 'Delete a user from firebase auth',
			},
			{
				name: 'Get User by UID',
				value: 'getUser',
				description: 'Get user information by UID',
				action: 'Get user information by UID',
			},
			{
				name: 'List All Users',
				value: 'listUsers',
				description: 'List all users in Firebase Auth',
				action: 'List all users in firebase auth',
			},
			{
				name: 'Update User',
				value: 'updateUser',
				description: 'Update user information',
				action: 'Update user information',
			},
			{
				name: 'Verify ID Token',
				value: 'verifyIdToken',
				description: 'Verify a Firebase ID token',
				action: 'Verify a firebase id token',
			},
		],
		default: 'createUser',
	},
];

const verifyIdTokenFields: INodeProperties[] = [
	{
		displayName: 'ID Token',
		name: 'idToken',
		type: 'string',
		typeOptions: { password: true },
		default: '',
		required: true,
		description: 'The Firebase ID token to verify',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['verifyIdToken'],
			},
		},
	},
];

const getUserFields: INodeProperties[] = [
	{
		displayName: 'User UID',
		name: 'uid',
		type: 'string',
		default: '',
		required: true,
		description: 'The UID of the user to retrieve',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['getUser'],
			},
		},
	},
];

const listUsersFields: INodeProperties[] = [
	{
		displayName: 'Max Results',
		name: 'maxResults',
		type: 'number',
		default: 1000,
		description: 'Maximum number of users to return (max 1000)',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['listUsers'],
			},
		},
		typeOptions: {
			minValue: 1,
			maxValue: 1000,
		},
	},
	{
		displayName: 'Next Page Token',
		name: 'nextPageToken',
		type: 'string',
		typeOptions: { password: true },
		default: '',
		description: 'Next page token for pagination',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['listUsers'],
			},
		},
	},
];

const createUserFields: INodeProperties[] = [
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		placeholder: 'name@email.com',
		default: '',
		description: 'The email address for the new user',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['createUser'],
			},
		},
	},
	{
		displayName: 'Password',
		name: 'password',
		type: 'string',
		default: '',
		description: 'The password for the new user',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['createUser'],
			},
		},
		typeOptions: {
			password: true,
		},
	},
	{
		displayName: 'Display Name',
		name: 'displayName',
		type: 'string',
		default: '',
		description: 'The display name for the new user',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['createUser'],
			},
		},
	},
	{
		displayName: 'Phone Number',
		name: 'phoneNumber',
		type: 'string',
		default: '',
		description: 'The phone number for the new user',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['createUser'],
			},
		},
	},
	{
		displayName: 'Email Verified',
		name: 'emailVerified',
		type: 'boolean',
		default: false,
		description: 'Whether the email is verified',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['createUser'],
			},
		},
	},
	{
		displayName: 'Disabled',
		name: 'disabled',
		type: 'boolean',
		default: false,
		description: 'Whether the user account is disabled',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['createUser'],
			},
		},
	},
];

const updateUserFields: INodeProperties[] = [
	{
		displayName: 'User UID',
		name: 'uid',
		type: 'string',
		default: '',
		required: true,
		description: 'The UID of the user to update',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['updateUser'],
			},
		},
	},
	{
		displayName: 'Email',
		name: 'email',
		type: 'string',
		placeholder: 'name@email.com',
		default: '',
		description: 'The new email address for the user',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['updateUser'],
			},
		},
	},
	{
		displayName: 'Display Name',
		name: 'displayName',
		type: 'string',
		default: '',
		description: 'The new display name for the user',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['updateUser'],
			},
		},
	},
	{
		displayName: 'Phone Number',
		name: 'phoneNumber',
		type: 'string',
		default: '',
		description: 'The new phone number for the user',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['updateUser'],
			},
		},
	},
	{
		displayName: 'Email Verified',
		name: 'emailVerified',
		type: 'boolean',
		default: false,
		description: 'Whether the email is verified',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['updateUser'],
			},
		},
	},
	{
		displayName: 'Disabled',
		name: 'disabled',
		type: 'boolean',
		default: false,
		description: 'Whether the user account is disabled',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['updateUser'],
			},
		},
	},
];

const deleteUserFields: INodeProperties[] = [
	{
		displayName: 'User UID',
		name: 'uid',
		type: 'string',
		default: '',
		required: true,
		description: 'The UID of the user to delete',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['deleteUser'],
			},
		},
	},
];

const createCustomTokenFields: INodeProperties[] = [
	{
		displayName: 'User UID',
		name: 'uid',
		type: 'string',
		default: '',
		required: true,
		description: 'The UID of the user to create a custom token for',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['createCustomToken'],
			},
		},
	},
	{
		displayName: 'Custom Claims',
		name: 'customClaims',
		type: 'json',
		default: '{}',
		description: 'Additional custom claims to include in the token (JSON object)',
		displayOptions: {
			show: {
				resource: ['auth'],
				operation: ['createCustomToken'],
			},
		},
	},
];



export const firebaseFields: INodeProperties[] = [
	/* -------------------------------------------------------------------------- */
	/*                              auth:verifyIdToken                            */
	/* -------------------------------------------------------------------------- */
	...verifyIdTokenFields,

	/* -------------------------------------------------------------------------- */
	/*                                auth:getUser                                */
	/* -------------------------------------------------------------------------- */
	...getUserFields,

	/* -------------------------------------------------------------------------- */
	/*                               auth:listUsers                               */
	/* -------------------------------------------------------------------------- */
	...listUsersFields,

	/* -------------------------------------------------------------------------- */
	/*                               auth:createUser                              */
	/* -------------------------------------------------------------------------- */
	...createUserFields,

	/* -------------------------------------------------------------------------- */
	/*                               auth:updateUser                              */
	/* -------------------------------------------------------------------------- */
	...updateUserFields,

	/* -------------------------------------------------------------------------- */
	/*                               auth:deleteUser                              */
	/* -------------------------------------------------------------------------- */
	...deleteUserFields,

	/* -------------------------------------------------------------------------- */
	/*                             auth:createCustomToken                         */
	/* -------------------------------------------------------------------------- */
	...createCustomTokenFields,

];
