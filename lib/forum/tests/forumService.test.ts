// lib/forum/tests/forumService.test.ts

import { describe, it, expect } from 'vitest';
import * as ForumServiceModule from '../forumService';
import { ForumService } from '../forumService';

describe('ForumService wiring', () => {
  it('barrel module is defined', () => {
    expect(ForumServiceModule).toBeDefined();
  });

  it('ForumService class is exported', () => {
    expect(ForumService).toBeDefined();
    expect(typeof ForumService).toBe('function');
  });
});
