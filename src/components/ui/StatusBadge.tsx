import {Badge, type Tone} from './Badge';
import type {ContactStatus, DealStage} from '../../types/api';
import {CONTACT_STATUS_LABEL, DEAL_STAGE_LABEL} from '../../lib/format';

const CONTACT_TONE: Record<ContactStatus, Tone> = {
  LEAD: 'gray',
  PROSPECT: 'blue',
  CUSTOMER: 'green',
  CHURNED: 'red',
};

const DEAL_TONE: Record<DealStage, Tone> = {
  LEAD: 'gray',
  QUALIFIED: 'blue',
  PROPOSAL: 'amber',
  NEGOTIATION: 'amber',
  WON: 'green',
  LOST: 'red',
};

export function ContactStatusBadge({status}: {status: ContactStatus}) {
  return <Badge tone={CONTACT_TONE[status]}>{CONTACT_STATUS_LABEL[status]}</Badge>;
}

export function DealStageBadge({stage}: {stage: DealStage}) {
  return <Badge tone={DEAL_TONE[stage]}>{DEAL_STAGE_LABEL[stage]}</Badge>;
}

export const DEAL_STAGE_ACCENT: Record<DealStage, string> = {
  LEAD: 'bg-[#9aa0ab]',
  QUALIFIED: 'bg-blue',
  PROPOSAL: 'bg-[#d99a00]',
  NEGOTIATION: 'bg-[#b97900]',
  WON: 'bg-success',
  LOST: 'bg-danger',
};
