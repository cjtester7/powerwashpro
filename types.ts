
export type ChatRole = 'user' | 'model' | 'function';

export interface Message {
  id: string;
  role: ChatRole;
  text: string;
  toolResult?: any;
}
