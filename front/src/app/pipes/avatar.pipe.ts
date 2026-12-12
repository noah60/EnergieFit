import { Pipe, PipeTransform } from '@angular/core';
import { createAvatarDataUrl } from '../utils/avatar.util';

@Pipe({ name: 'avatar' })
export class AvatarPipe implements PipeTransform {
  transform(avatarUrl: string | undefined | null, name?: string): string {
    if (avatarUrl) return avatarUrl;
    return createAvatarDataUrl(name || 'User');
  }
}
