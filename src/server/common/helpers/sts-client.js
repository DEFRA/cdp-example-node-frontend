import { STSClient } from '@aws-sdk/client-sts'
import {
  fromNodeProviderChain,
  fromTemporaryCredentials
} from '@aws-sdk/credential-providers'

import { config } from '#/config/config.js'

const region = config.get('awsRegion')

// Deployed services already run as their own role. Locally we have to assume it, or the token names the root user.
function buildLocalOptions() {
  const endpoint = config.get('localstackEndpoint')

  return {
    region,
    endpoint,
    credentials: fromTemporaryCredentials({
      params: {
        RoleArn: `arn:aws:iam::000000000000:role/${config.get('serviceName')}`,
        RoleSessionName: 'local'
      },
      clientConfig: { region, endpoint }
    })
  }
}

export const stsClient = new STSClient(
  config.get('isDevelopment')
    ? buildLocalOptions()
    : { region, credentials: fromNodeProviderChain() }
)
