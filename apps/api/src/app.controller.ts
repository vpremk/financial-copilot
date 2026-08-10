import { Body, Controller, Get, Post } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  getHealth() {
    return this.appService.getHealth();
  }

  @Get('profile')
  async getProfile() {
    return this.appService.getProfile();
  }

  @Get('chat')
  getChatInfo() {
    return {
      message: 'Chat endpoint is ready. Send a POST request with a message to begin.',
      status: 'ready',
    };
  }

  @Post('chat')
  async postChat(
    @Body() body: { message?: string; profile?: Record<string, number> },
  ) {
    return this.appService.postChat(body?.message || '', body?.profile);
  }
}
