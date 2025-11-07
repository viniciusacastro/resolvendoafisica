export enum InputMode {
  Text = 'text',
  File = 'file',
}

export interface InputFile {
  name: string;
  type: string;
  base64: string;
  previewUrl: string;
}
