import type { TemplateKey } from '@/lib/design';
import type { Template } from '../primitives';
import { modern } from './modern';
import { official } from './official';
import { photo } from './photo';

export const templates: Record<TemplateKey, Template> = { photo, modern, official };
