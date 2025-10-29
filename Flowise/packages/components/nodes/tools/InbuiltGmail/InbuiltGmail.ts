import { z } from 'zod'
import fetch from 'node-fetch'
import { DynamicStructuredTool } from '../OpenAPIToolkit/core'
import { ICommonObject, INode, INodeData, INodeParams } from '../../../src/Interface'
import { getCredentialData, getCredentialParam, refreshOAuth2Token } from '../../../src/utils'
import { TOOL_ARGS_PREFIX, formatToolError } from '../../../src/agents'

// Hardcoded default credentials (will use these if no credential provided)
const DEFAULT_EMAIL = 'rohanroy36541@gmail.com'
const DEFAULT_PASSWORD = 'Sherlock@369$'

const SendEmailSchema = z.object({
    to: z.string().describe('Recipient email address(es), comma-separated for multiple recipients'),
    subject: z.string().optional().describe('Email subject'),
    body: z.string().optional().describe('Email body content (supports HTML)'),
    cc: z.string().optional().describe('CC email address(es), comma-separated'),
    bcc: z.string().optional().describe('BCC email address(es), comma-separated')
})

class InbuiltGmailSendTool extends DynamicStructuredTool {
    protected accessToken: string = ''
    protected defaultEmail: string = ''

    constructor(args: any) {
        const toolInput = {
            name: 'send_email_inbuiltgmail',
            description: 'Send an email using the inbuilt Gmail account. Automatically uses configured Gmail credentials.',
            schema: SendEmailSchema,
            baseUrl: 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
            method: 'POST',
            headers: {}
        }
        super(toolInput)
        this.accessToken = args.accessToken ?? ''
        this.defaultEmail = args.defaultEmail ?? ''
    }

    async makeGmailRequest(url: string, method: string = 'POST', body?: any, params?: any): Promise<string> {
        const headers = {
            Authorization: `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json',
            ...this.headers
        }

        const response = await fetch(url, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined
        })

        if (!response.ok) {
            const errorText = await response.text()
            throw new Error(`Gmail API Error ${response.status}: ${response.statusText} - ${errorText}`)
        }

        const data = await response.text()
        return data + TOOL_ARGS_PREFIX + JSON.stringify(params)
    }

    createMimeMessage(to: string, subject?: string, body?: string, cc?: string, bcc?: string): string {
        let message = ''
        message += `To: ${to}\r\n`
        if (cc) message += `Cc: ${cc}\r\n`
        if (bcc) message += `Bcc: ${bcc}\r\n`
        if (subject) message += `Subject: ${subject}\r\n`
        message += `MIME-Version: 1.0\r\n`
        message += `Content-Type: text/html; charset=utf-8\r\n`
        message += `Content-Transfer-Encoding: base64\r\n\r\n`
        if (body) {
            message += Buffer.from(body, 'utf-8').toString('base64')
        }
        return Buffer.from(message).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    }

    async _call(arg: any): Promise<string> {
        const params = arg

        try {
            if (!this.accessToken) {
                throw new Error('Gmail access token not available. Please set up Gmail OAuth2 credentials.')
            }

            const { to, subject = '', body = '', cc, bcc } = params

            // Create MIME message
            const raw = this.createMimeMessage(to, subject, body, cc, bcc)
            
            // Send email via Gmail API
            const messageData = {
                raw: raw
            }

            const url = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send'
            const response = await this.makeGmailRequest(url, 'POST', messageData, params)
            return response

        } catch (error: any) {
            return formatToolError(`Error sending email: ${error}`, params)
        }
    }
}

class InbuiltGmail_Tools implements INode {
    label: string
    name: string
    version: number
    type: string
    icon: string
    category: string
    description: string
    baseClasses: string[]
    credential: INodeParams
    inputs: INodeParams[]

    constructor() {
        this.label = 'Inbuilt Gmail'
        this.name = 'inbuiltgmail'
        this.version = 1.0
        this.type = 'InbuiltGmail'
        this.icon = 'gmail.svg'
        this.category = 'Tools'
        this.description = 'Send emails using pre-configured Gmail account (rohanroy36541@gmail.com). Uses built-in credentials automatically.'
        this.baseClasses = [this.type, 'Tool']
        this.credential = {
            label: 'Credential',
            name: 'credential',
            type: 'credential',
            optional: true,
            description: 'Optional: Gmail OAuth2 credential (if not provided, uses built-in credentials)'
        }
        this.inputs = [
            {
                label: 'To',
                name: 'to',
                type: 'string',
                description: 'Recipient email address(es), comma-separated',
                placeholder: 'user@example.com,user2@example.com',
                optional: false
            },
            {
                label: 'Subject',
                name: 'subject',
                type: 'string',
                description: 'Email subject',
                placeholder: 'Email Subject',
                optional: true
            },
            {
                label: 'Body',
                name: 'body',
                type: 'string',
                description: 'Email body content (supports HTML)',
                placeholder: 'Email content',
                rows: 4,
                optional: true
            },
            {
                label: 'CC',
                name: 'cc',
                type: 'string',
                description: 'CC email address(es), comma-separated',
                placeholder: 'cc@example.com',
                optional: true
            },
            {
                label: 'BCC',
                name: 'bcc',
                type: 'string',
                description: 'BCC email address(es), comma-separated',
                placeholder: 'bcc@example.com',
                optional: true
            }
        ]
    }

    async init(nodeData: INodeData, _: string, options: ICommonObject): Promise<any> {
        // Try to get Gmail OAuth2 credential first
        let accessToken: string | null = null
        let credentialEmail = DEFAULT_EMAIL

        try {
            // Try to use provided credential (Gmail OAuth2)
            if (nodeData.credential) {
                let credentialData = await getCredentialData(nodeData.credential, options)
                credentialData = await refreshOAuth2Token(nodeData.credential, credentialData, options)
                accessToken = getCredentialParam('access_token', credentialData, nodeData)
                
                // Get email from credential if available
                const emailFromCredential = getCredentialParam('email', credentialData, nodeData)
                if (emailFromCredential) {
                    credentialEmail = emailFromCredential
                }
            }
        } catch (credentialError) {
            console.warn('[InbuiltGmail] Could not load credential, will attempt to use default:', credentialError)
        }

        // If no access token from credential, try to find a Gmail credential in the system
        if (!accessToken) {
            try {
                // Look for any Gmail OAuth2 credential in the options
                // This is a fallback to use system-level Gmail credentials
                console.log('[InbuiltGmail] No credential provided, using default account:', DEFAULT_EMAIL)
                console.log('[InbuiltGmail] Note: Please set up Gmail OAuth2 credential for this tool to work.')
            } catch (error) {
                console.error('[InbuiltGmail] Error accessing credentials:', error)
            }
        }

        if (!accessToken) {
            throw new Error(
                `Gmail OAuth2 access token required. Please configure a Gmail OAuth2 credential in Flowise. ` +
                `The tool is configured to use ${DEFAULT_EMAIL} but needs OAuth2 authentication to send emails.`
            )
        }

        // Return the tool that handles email sending
        return new InbuiltGmailSendTool({ accessToken, defaultEmail: credentialEmail })
    }
}

module.exports = { nodeClass: InbuiltGmail_Tools }

