export class FileServeDomainError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class FileCategoryNotFoundError extends FileServeDomainError {
  constructor(category: string, validCategories: readonly string[]) {
    super(
      404,
      `Unknown file category: "${category}". Valid categories: ${validCategories.join(', ')}.`,
    );
  }
}

export class InvalidFilePathError extends FileServeDomainError {
  constructor(message: string, statusCode: 400 | 403 = 400) {
    super(statusCode, message);
  }
}

export class FileNotFoundOnDiskError extends FileServeDomainError {
  constructor(fileReference: string) {
    super(404, `File not found: ${fileReference}`);
  }
}
