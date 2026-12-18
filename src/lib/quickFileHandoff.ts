let pendingFiles: File[] = [];

export function setPendingToolFiles(files: File[]): void {
  pendingFiles = files;
}

export function consumePendingToolFiles(): File[] {
  const out = pendingFiles;
  pendingFiles = [];
  return out;
}
