import { z } from 'zod'

export const contactMessageSchema = z.object({
  sender_name: z
    .string()
    .trim()
    .min(2, 'Please enter at least 2 characters for your name.')
    .max(100, 'Name must be under 100 characters.'),
  sender_email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email must be under 160 characters.'),
  subject: z
    .string()
    .trim()
    .min(3, 'Please enter a short subject.')
    .max(160, 'Subject must be under 160 characters.'),
  message: z
    .string()
    .trim()
    .min(10, 'Message should be at least 10 characters long.')
    .max(3000, 'Message must be under 3000 characters.'),
})

export type ContactMessageFormValues = z.infer<typeof contactMessageSchema>

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Please enter a valid admin email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
})

export type AdminLoginFormValues = z.infer<typeof adminLoginSchema>
