module.exports = {
	nodes: [
		require('./dist/nodes/Firebase/Firebase.node.js').Firebase,
	],
	credentials: [
		require('./dist/credentials/FirebaseApi.credentials.js').FirebaseApi,
	],
};
