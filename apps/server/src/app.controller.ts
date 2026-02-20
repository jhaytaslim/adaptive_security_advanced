import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';
import { DeviceProfile } from '@adaptive/crypto-core/server';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('connect')
  connect(
    @Body() body: { deviceId: string; profile: DeviceProfile; id: string },
  ) {
    console.log('json: ', { app: this.appService, body });
    return this.appService.connect(body);
  }

  @Post('data')
  async data(
    @Body()
    body: {
      iv: any;
      encrypted: string;
      timestamp: Date;
      profile: string;
      id: string;
    },
  ) {
    console.log('cntrl: ', { body });
    return await this.appService.processData(body);
  }

  @Get('benchmark')
  async benchmark() {
    return await this.appService.runBenchmarks();
  }

  @Get('test/lighthouse')
  async lighthouse() {
    const lighthouse = require('lighthouse');
    const result = await lighthouse('http://localhost:3000', {
      output: 'json',
    });
    return result.lhr;
  }

  @Get('test/load')
  async loadTest() {
    const autocannon = require('autocannon');
    return new Promise((resolve) => {
      autocannon(
        {
          url: 'http://localhost:3000/',
          connections: 10,
          duration: 10,
        },
        (err: any, result: any) => {
          resolve(result);
        },
      );
    });
  }
}
