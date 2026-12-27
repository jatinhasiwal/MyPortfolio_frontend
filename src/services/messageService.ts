import { apiRequest } from './apiClient'
import type { ContactMessageInput } from '../types/portfolio'

export async function submitContactMessage(input: ContactMessageInput): Promise<void> {
  await apiRequest('/messages', {
    method: 'POST',
    body: {
      sender_name: input.sender_name.trim(),
      sender_email: input.sender_email.trim().toLowerCase(),
      subject: input.subject.trim(),
      message: input.message.trim(),
    },
  })
}
