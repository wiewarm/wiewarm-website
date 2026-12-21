// Declarative WebMCP attributes (https://developer.chrome.com/docs/ai/webmcp/declarative-api).
// Experimental browser feature: a form with toolname and tooldescription becomes a tool that AI agents can call.
import 'react';

declare module 'react' {
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
    /** Present (empty string) to let the agent submit the form without a user click. */
    toolautosubmit?: '';
  }
  interface InputHTMLAttributes<T> {
    toolparamdescription?: string;
  }
}
