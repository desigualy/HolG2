// components/dev/ApiBridgeForm.tsx
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export interface ApiBridgeRequest {
  method: HttpMethod;
  url: string;
  headers: string;
  body: string;
}

export interface ApiBridgeFormProps {
  request: ApiBridgeRequest;
  onChange: (field: keyof ApiBridgeRequest, value: string) => void;
  formattedBody: string;
}

/**
 * Low-level API bridge form used only in dev tools.
 * This component is dumb: it just renders the form and
 * fires onChange when fields change. The page owns the state.
 */
const ApiBridgeForm: React.FC<ApiBridgeFormProps> = ({
  request,
  onChange,
  formattedBody,
}) => {
  const [isSending, setIsSending] = useState(false);
  const [responseStatus, setResponseStatus] = useState<string | null>(null);
  const [responseBody, setResponseBody] = useState<string>('');
  const [responseHeaders, setResponseHeaders] = useState<string>('');

  const handleSend = async () => {
    if (!request.url.trim()) {
      setResponseStatus('Missing URL');
      setResponseBody('');
      setResponseHeaders('');
      return;
    }

    setIsSending(true);
    setResponseStatus(null);
    setResponseBody('');
    setResponseHeaders('');

    try {
      // Parse headers from "Key: Value" lines
      const headers: Record<string, string> = {};
      for (const line of request.headers.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        const idx = trimmed.indexOf(':');
        if (idx === -1) continue;
        const key = trimmed.slice(0, idx).trim();
        const value = trimmed.slice(idx + 1).trim();
        if (key) headers[key] = value;
      }

      const init: RequestInit = {
        method: request.method,
        headers,
      };

      if (request.method !== 'GET' && request.body.trim()) {
        init.body = request.body;
      }

      const res = await fetch(request.url, init);

      setResponseStatus(`${res.status} ${res.statusText}`);

      const resText = await res.text();
      // Try to pretty-print JSON if possible
      try {
        const parsed = JSON.parse(resText);
        setResponseBody(JSON.stringify(parsed, null, 2));
      } catch {
        setResponseBody(resText);
      }

      // Render response headers
      const headerLines: string[] = [];
      res.headers.forEach((value, key) => {
        headerLines.push(`${key}: ${value}`);
      });
      setResponseHeaders(headerLines.join('\n'));
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message?: unknown }).message)
          : 'Unknown error while sending request.';

      setResponseStatus('Request failed');
      setResponseBody(message);
      setResponseHeaders('');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Request line */}
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="w-full md:w-40">
          <Label htmlFor="method">Method</Label>
          <Select
            value={request.method}
            onValueChange={(value: HttpMethod) =>
              onChange('method', value)
            }
          >
            <SelectTrigger id="method">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="GET">GET</SelectItem>
              <SelectItem value="POST">POST</SelectItem>
              <SelectItem value="PUT">PUT</SelectItem>
              <SelectItem value="PATCH">PATCH</SelectItem>
              <SelectItem value="DELETE">DELETE</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
          <Label htmlFor="url">URL</Label>
          <Input
            id="url"
            placeholder="https://api.example.com/path"
            value={request.url}
            onChange={(
              e: React.ChangeEvent<HTMLInputElement>,
            ) => onChange('url', e.target.value)}
          />
        </div>

        <div className="flex items-end">
          <Button
            type="button"
            onClick={handleSend}
            disabled={isSending}
            className="w-full md:w-auto"
          >
            {isSending ? 'Sending…' : 'Send Request'}
          </Button>
        </div>
      </div>

      {/* Headers */}
      <div>
        <Label htmlFor="headers">Headers</Label>
        <Textarea
          id="headers"
          rows={4}
          placeholder={`Content-Type: application/json\nAuthorization: Bearer <token>`}
          value={request.headers}
          onChange={(
            e: React.ChangeEvent<HTMLTextAreaElement>,
          ) => onChange('headers', e.target.value)}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          One header per line in <code>Key: Value</code> format.
        </p>
      </div>

      {/* Body */}
      <div>
        <Label htmlFor="body">Body</Label>
        <Textarea
          id="body"
          rows={8}
          placeholder='{"example": "payload"}'
          value={formattedBody}
          onChange={(
            e: React.ChangeEvent<HTMLTextAreaElement>,
          ) => onChange('body', e.target.value)}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          Raw request body. JSON will be auto-formatted when possible.
        </p>
      </div>

      {/* Response */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <Label>Response Status &amp; Body</Label>
          <div className="mt-1 rounded-md border bg-muted/40 p-2">
            <div className="mb-2 text-xs font-mono text-muted-foreground">
              {responseStatus ?? 'No response yet.'}
            </div>
            <Textarea
              readOnly
              rows={14}
              value={responseBody}
              className="min-h-[260px]"
            />
          </div>
        </div>

        <div>
          <Label>Response Headers</Label>
          <div className="mt-1 rounded-md border bg-muted/40 p-2">
            <Textarea
              readOnly
              rows={14}
              value={responseHeaders}
              className="min-h-[260px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiBridgeForm;
