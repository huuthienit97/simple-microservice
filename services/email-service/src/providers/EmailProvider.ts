/**
 * Base Email Provider Interface
 */

export interface EmailData {
  to: string;
  toName?: string;
  from: string;
  fromName?: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
  attachments?: EmailAttachment[];
  metadata?: Record<string, any>;
}

export interface EmailAttachment {
  filename: string;
  content: Buffer | string;
  contentType?: string;
  encoding?: string;
  cid?: string; // Content-ID for embedded images
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  provider: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export interface ProviderStatus {
  isConnected: boolean;
  isHealthy: boolean;
  lastChecked: Date;
  error?: string;
}

export interface ProviderConfig {
  [key: string]: any;
}

/**
 * Base Email Provider Interface
 * All email providers must implement this interface
 */
export abstract class EmailProvider {
  public readonly name: string;
  public readonly type: string;
  protected config: ProviderConfig;
  protected isInitialized: boolean = false;

  constructor(name: string, type: string, config: ProviderConfig) {
    this.name = name;
    this.type = type;
    this.config = config;
  }

  /**
   * Initialize the provider with configuration
   */
  abstract initialize(config: ProviderConfig): Promise<void>;

  /**
   * Validate provider configuration
   */
  abstract validateConfig(config: ProviderConfig): boolean;

  /**
   * Send email using this provider
   */
  abstract sendEmail(emailData: EmailData): Promise<EmailResult>;

  /**
   * Get provider status
   */
  abstract getStatus(): Promise<ProviderStatus>;

  /**
   * Test provider connection
   */
  abstract testConnection(): Promise<boolean>;

  /**
   * Get provider configuration
   */
  getConfig(): ProviderConfig {
    return { ...this.config };
  }

  /**
   * Update provider configuration
   */
  updateConfig(config: ProviderConfig): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Check if provider is initialized
   */
  isReady(): boolean {
    return this.isInitialized;
  }

  /**
   * Get provider name
   */
  getName(): string {
    return this.name;
  }

  /**
   * Get provider type
   */
  getType(): string {
    return this.type;
  }

  /**
   * Validate email data before sending
   */
  protected validateEmailData(emailData: EmailData): void {
    if (!emailData.to || !emailData.from || !emailData.subject) {
      throw new Error('Missing required email fields: to, from, subject');
    }

    if (!emailData.htmlContent && !emailData.textContent) {
      throw new Error('Either htmlContent or textContent must be provided');
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailData.to)) {
      throw new Error('Invalid recipient email format');
    }
    if (!emailRegex.test(emailData.from)) {
      throw new Error('Invalid sender email format');
    }
  }

  /**
   * Format error message
   */
  protected formatError(error: any): string {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    return 'Unknown error occurred';
  }

  /**
   * Create success result
   */
  protected createSuccessResult(messageId: string, metadata?: Record<string, any>): EmailResult {
    return {
      success: true,
      messageId,
      provider: this.name,
      timestamp: new Date(),
      ...(metadata && { metadata })
    };
  }

  /**
   * Create error result
   */
  protected createErrorResult(error: string, metadata?: Record<string, any>): EmailResult {
    return {
      success: false,
      error,
      provider: this.name,
      timestamp: new Date(),
      ...(metadata && { metadata })
    };
  }
}
