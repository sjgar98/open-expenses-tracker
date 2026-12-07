import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { toClientNetwork } from 'src/utils/client-network.utils';

@Injectable()
export class ClientNetworkThrottlerGuard extends ThrottlerGuard {
  protected getTracker(req: Record<string, any>): Promise<string> {
    return Promise.resolve(toClientNetwork(req.ip as string | undefined));
  }
}
