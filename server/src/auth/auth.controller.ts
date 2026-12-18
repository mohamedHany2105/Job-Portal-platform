import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AcceptInvitationDto, LoginDto, RegisterDto } from './auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() input: RegisterDto) {
    return this.auth.register(input);
  }

  @Post('login')
  login(@Body() input: LoginDto) {
    return this.auth.login(input);
  }

  @Post('invitations/accept')
  acceptInvitation(@Body() input: AcceptInvitationDto) {
    return this.auth.acceptInvitation(input);
  }
}