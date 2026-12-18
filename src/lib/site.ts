const configuredUrl = process.env.SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);

export const siteUrl = configuredUrl ? new URL(configuredUrl) : undefined;
