import { GetWebIdentityTokenCommand } from '@aws-sdk/client-sts'

import { stsClient } from '#/server/common/helpers/sts-client.js'

const fiveMinutesInSeconds = 300

export async function getServiceToken(audience) {
  const { WebIdentityToken } = await stsClient.send(
    new GetWebIdentityTokenCommand({
      Audience: [audience],
      SigningAlgorithm: 'RS256',
      DurationSeconds: fiveMinutesInSeconds
    })
  )

  return WebIdentityToken
}
