import type { AWS } from '@serverless/typescript';
import getWeather from '@functions/getWeather';

const serverlessConfiguration: AWS = {
  service: 'practical',
  frameworkVersion: '3',
  plugins: ['serverless-esbuild','serverless-offline','serverless-domain-manager'],
  provider: {
    name: 'aws',
    runtime: 'nodejs20.x',
    profile:'sls',
    stage:'dev',
    stackName: '${self:service}-stack-${self:provider.stage}',
    apiName: '${self:service}-${self:provider.stage}',
    region:'us-west-2',
    apiGateway: {
      minimumCompressionSize: 1024,
      shouldStartNameWithService: true,
    },
    environment: {
      AWS_NODEJS_CONNECTION_REUSE_ENABLED: '1',
      NODE_OPTIONS: '--enable-source-maps --stack-trace-limit=1000',
      OPENWEATHER_API_KEY: process.env.OPENWEATHER_API_KEY || '48a80a44ef75a54a32bce19fd118b73b'
    },
  },
  // import the function via paths
  functions: { getWeather },
  package: { individually: true },
  custom: {
    esbuild: {
      bundle: true,
      minify: false,
      sourcemap: true,
      exclude: ['aws-sdk'],
      target: 'node20',
      define: { 'require.resolve': undefined },
      platform: 'node',
      concurrency: 10,
    },

      customDomain:{
      domainName:'weather.manodya.online',
      certificateName:'*.manodya.online',
      basePath: '',
      stage:'dev',
      createRoute53Record:true,
      endpointType:'regional',
    }
  },
};

module.exports = serverlessConfiguration;
