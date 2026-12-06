/** A setting from the environment, trimmed, or '' when it is not set. */
export const env = (name: string): string => process.env[name]?.trim() ?? '';
