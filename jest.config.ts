import type { Config } from '@jest/types';

// The integration specs need the Kafka 2.8.0 test cluster (brokers on
// localhost:52800 and localhost:52801); see the README.
const config: Config.InitialOptions = {
	moduleFileExtensions: ['js', 'json', 'ts'],
	rootDir: '.',
	roots: ['<rootDir>/test'],
	testRegex: '\\.e2e-spec\\.ts$',
	transform: {
		'^.+\\.(t|j)s$': 'ts-jest'
	},
	testEnvironment: 'node'
};

export default config;
