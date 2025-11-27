import z from "zod";

export const OpportunitySchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  category: z.enum(['competition', 'event', 'hackathon', 'internship']),
  organization_name: z.string(),
  organization_type: z.enum(['college', 'company', 'nonprofit', 'government']),
  location: z.string().nullable(),
  deadline: z.string().nullable(),
  application_url: z.string().nullable(),
  requirements: z.string().nullable(),
  prize_amount: z.string().nullable(),
  is_remote: z.number().int().min(0).max(1),
  is_featured: z.number().int().min(0).max(1),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreateOpportunitySchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.enum(['competition', 'event', 'hackathon', 'internship']),
  organization_name: z.string().min(1, "Organization name is required"),
  organization_type: z.enum(['college', 'company', 'nonprofit', 'government']),
  location: z.string().optional(),
  deadline: z.string().optional(),
  application_url: z.string().url().optional().or(z.literal("")),
  requirements: z.string().optional(),
  prize_amount: z.string().optional(),
  is_remote: z.boolean().default(false),
  is_featured: z.boolean().default(false),
});

export const OpportunityFiltersSchema = z.object({
  category: z.enum(['competition', 'event', 'hackathon', 'internship']).optional(),
  organization_type: z.enum(['college', 'company', 'nonprofit', 'government']).optional(),
  location: z.string().optional(),
  is_remote: z.boolean().optional(),
  search: z.string().optional(),
});

export type Opportunity = z.infer<typeof OpportunitySchema>;
export type CreateOpportunity = z.infer<typeof CreateOpportunitySchema>;
export type OpportunityFilters = z.infer<typeof OpportunityFiltersSchema>;
