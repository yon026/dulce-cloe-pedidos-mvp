module.exports = {

    flowFile: "flows.json",

    flowFilePretty: true,

    uiPort: 1880,

    credentialSecret: process.env.NODE_RED_CREDENTIAL_SECRET,

    adminAuth: {
        type: "credentials",
        users: [
            {
                username: process.env.NODE_RED_ADMIN_USER,
                password: process.env.NODE_RED_ADMIN_PASSWORD_HASH,
                permissions: "*"
            }
        ]
    },

    functionExternalModules: true,

    functionGlobalContext: {
        bcrypt: require("bcryptjs"),
        crypto: require("crypto")
    },

    logging: {
        console: {
            level: "info",
            metrics: false,
            audit: false
        }
    }

};
