import { RecipientItem } from '../types/document';

/**
 * Normalizes field names for flexible matching (e.g. "First Name", "firstname", "first_name" -> "firstname")
 */
export function normalizeFieldName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Retrieves the matching value from a recipient item regardless of field casing,
 * honoring any explicit fieldMappings configured in the Match Fields dialog.
 */
export function getFieldFromRecipient(
  recipient: RecipientItem | undefined,
  fieldName: string,
  fieldMappings?: Record<string, string>
): any {
  if (!recipient) return '';

  // 1. Check explicit fieldMappings first
  if (fieldMappings) {
    const norm = normalizeFieldName(fieldName);
    const mappedKey =
      fieldMappings[fieldName] ||
      fieldMappings[Object.keys(fieldMappings).find((k) => normalizeFieldName(k) === norm) || ''];
    if (
      mappedKey &&
      mappedKey !== '(not matched)' &&
      (recipient as any)[mappedKey] !== undefined &&
      (recipient as any)[mappedKey] !== null
    ) {
      return (recipient as any)[mappedKey];
    }
  }

  // 2. Direct key or case-insensitive / normalized match
  const normalized = normalizeFieldName(fieldName);
  const matchKey = Object.keys(recipient).find((k) => normalizeFieldName(k) === normalized);
  if (matchKey && recipient[matchKey] !== undefined && recipient[matchKey] !== null) {
    return recipient[matchKey];
  }
  return '';
}

/**
 * Evaluates an IF...THEN...ELSE condition against a recipient
 */
export function evaluateIfRule(
  recipient: RecipientItem | undefined,
  fieldName: string,
  opCode: string,
  compareVal: string,
  thenText: string,
  elseText: string,
  fieldMappings?: Record<string, string>
): string {
  const rawFieldVal = String(getFieldFromRecipient(recipient, fieldName, fieldMappings)).trim();
  const rawCompareVal = compareVal.trim();

  let isTrue = false;
  const numField = Number(rawFieldVal);
  const numCompare = Number(rawCompareVal);
  const isNumeric = !isNaN(numField) && !isNaN(numCompare) && rawFieldVal !== '' && rawCompareVal !== '';

  switch (opCode.toLowerCase()) {
    case '==':
    case '=':
    case 'equal to':
      isTrue = rawFieldVal.toLowerCase() === rawCompareVal.toLowerCase();
      break;
    case '!=':
    case '<>':
    case 'not equal to':
      isTrue = rawFieldVal.toLowerCase() !== rawCompareVal.toLowerCase();
      break;
    case '<':
    case 'less than':
      isTrue = isNumeric ? numField < numCompare : rawFieldVal.localeCompare(rawCompareVal) < 0;
      break;
    case '>':
    case 'greater than':
      isTrue = isNumeric ? numField > numCompare : rawFieldVal.localeCompare(rawCompareVal) > 0;
      break;
    case '<=':
    case 'less than or equal':
      isTrue = isNumeric ? numField <= numCompare : rawFieldVal.localeCompare(rawCompareVal) <= 0;
      break;
    case '>=':
    case 'greater than or equal':
      isTrue = isNumeric ? numField >= numCompare : rawFieldVal.localeCompare(rawCompareVal) >= 0;
      break;
    case 'is_blank':
    case 'is blank':
      isTrue = rawFieldVal.length === 0;
      break;
    case 'not_blank':
    case 'is not blank':
      isTrue = rawFieldVal.length > 0;
      break;
    default:
      isTrue = rawFieldVal.toLowerCase() === rawCompareVal.toLowerCase();
  }

  return isTrue ? thenText : elseText;
}

/**
 * Evaluates single line text string (e.g. for canvas text item rendering)
 */
export function evaluateMergeText(
  text: string,
  recipient: RecipientItem | undefined,
  recordIndex: number = 0,
  totalRecords: number = 1,
  fieldMappings?: Record<string, string>
): string {
  if (!text || !recipient) return text;
  if (!text.includes('«') && !text.includes('data-merge-field')) return text;

  let result = text;

  // 1. Evaluate AddressBlock using fieldMappings or direct recipient fields
  if (result.includes('«AddressBlock»')) {
    const titleVal = getFieldFromRecipient(recipient, 'Title', fieldMappings);
    const firstVal = getFieldFromRecipient(recipient, 'FirstName', fieldMappings);
    const lastVal = getFieldFromRecipient(recipient, 'LastName', fieldMappings);
    const compVal = getFieldFromRecipient(recipient, 'Company', fieldMappings);
    const addrVal = getFieldFromRecipient(recipient, 'Address1', fieldMappings);
    const cityVal = getFieldFromRecipient(recipient, 'City', fieldMappings);
    const stateVal = getFieldFromRecipient(recipient, 'State', fieldMappings);
    const zipVal = getFieldFromRecipient(recipient, 'ZipCode', fieldMappings);
    const countryVal = getFieldFromRecipient(recipient, 'Country', fieldMappings);

    const nameLine = `${titleVal ? titleVal + ' ' : ''}${firstVal || ''} ${lastVal || ''}`.trim();
    const cityStateZip = `${cityVal || ''}${cityVal && stateVal ? ', ' : ''}${stateVal || ''} ${zipVal || ''}`.trim();

    const lines = [nameLine, compVal, addrVal, cityStateZip, countryVal].filter(Boolean);
    result = result.replace(/«AddressBlock»/g, lines.join(', '));
  }

  // 2. Evaluate GreetingLine using fieldMappings or direct recipient fields
  if (result.includes('«GreetingLine»')) {
    const titleVal = getFieldFromRecipient(recipient, 'Title', fieldMappings);
    const firstVal = getFieldFromRecipient(recipient, 'FirstName', fieldMappings);
    const lastVal = getFieldFromRecipient(recipient, 'LastName', fieldMappings);
    const nameLine = `${titleVal ? titleVal + ' ' : ''}${firstVal || ''} ${lastVal || ''}`.trim() || 'Sir or Madam';
    result = result.replace(/«GreetingLine»/g, `Dear ${nameLine},`);
  }

  // 3. Evaluate Merge Record / Sequence Numbers
  if (result.includes('«MergeRecordNumber»')) {
    result = result.replace(/«MergeRecordNumber»/g, String(recordIndex + 1));
  }
  if (result.includes('«MergeSequenceNumber»')) {
    result = result.replace(/«MergeSequenceNumber»/g, String(recordIndex + 1));
  }

  // 4. Evaluate NextRecord token (in flat text, strip token)
  if (result.includes('«NextRecord»')) {
    result = result.replace(/«NextRecord»\s*/g, '');
  }

  // 5. Evaluate IF Rules: «IF:Field op "val" ? "ThenText" : "ElseText"»
  result = result.replace(
    /«IF:([^ ]+)\s+([^ ]+)\s+"([^"]*)"\s+\?\s+"([^"]*)"\s+:\s+"([^"]*)"»/g,
    (_, fName, op, compVal, thenT, elseT) => {
      return evaluateIfRule(recipient, fName, op, compVal, thenT, elseT, fieldMappings);
    }
  );

  // 6. Evaluate ASK / FILLIN rules
  result = result.replace(/«ASK:[^"]*"([^"]*)"\s*"([^"]*)"(?:\\o)?»/g, (_, _prompt, defVal) => defVal);
  result = result.replace(/«FILLIN:"([^"]*)"\s*"([^"]*)"(?:\\o)?»/g, (_, _prompt, defVal) => defVal);

  // 7. Evaluate generic fields: «FieldName»
  result = result.replace(/«([^»]+)»/g, (match, fieldName) => {
    const val = getFieldFromRecipient(recipient, fieldName, fieldMappings);
    if (val !== '') {
      return String(val);
    }
    return match;
  });

  return result;
}

/**
 * Fully merges HTML content for a recipient (used by Finish & Merge and HTML View)
 */
export function mergeHtmlForRecipient(
  templateHtml: string,
  recipient: RecipientItem,
  recordIndex: number = 0,
  totalRecords: number = 1,
  fieldMappings?: Record<string, string>
): string {
  let result = templateHtml;

  // Composite AddressBlock with standard HTML line breaks
  const titleVal = getFieldFromRecipient(recipient, 'Title', fieldMappings);
  const firstVal = getFieldFromRecipient(recipient, 'FirstName', fieldMappings);
  const lastVal = getFieldFromRecipient(recipient, 'LastName', fieldMappings);
  const compVal = getFieldFromRecipient(recipient, 'Company', fieldMappings);
  const addrVal = getFieldFromRecipient(recipient, 'Address1', fieldMappings);
  const addr2Val = getFieldFromRecipient(recipient, 'Address2', fieldMappings);
  const cityVal = getFieldFromRecipient(recipient, 'City', fieldMappings);
  const stateVal = getFieldFromRecipient(recipient, 'State', fieldMappings);
  const zipVal = getFieldFromRecipient(recipient, 'ZipCode', fieldMappings);
  const countryVal = getFieldFromRecipient(recipient, 'Country', fieldMappings);

  const nameLine = `${titleVal ? titleVal + ' ' : ''}${firstVal || ''} ${lastVal || ''}`.trim();
  const cityStateZip = `${cityVal || ''}${cityVal && stateVal ? ', ' : ''}${stateVal || ''} ${zipVal || ''}`.trim();

  const addressLines = [
    nameLine,
    compVal,
    addrVal,
    addr2Val,
    cityStateZip,
    countryVal,
  ].filter(Boolean);
  const addressBlockHtml = addressLines.join('<br/>');

  result = result.replace(/«AddressBlock»/g, addressBlockHtml);
  result = result.replace(
    /<span[^>]*data-merge-field="AddressBlock"[^>]*>.*?<\/span>/gi,
    addressBlockHtml
  );

  // Composite GreetingLine
  const greeting = `Dear ${nameLine || 'Sir or Madam'},`;
  result = result.replace(/«GreetingLine»/g, greeting);
  result = result.replace(
    /<span[^>]*data-merge-field="GreetingLine"[^>]*>.*?<\/span>/gi,
    greeting
  );

  // Merge numbers
  result = result.replace(/«MergeRecordNumber»/g, String(recordIndex + 1));
  result = result.replace(/«MergeSequenceNumber»/g, String(recordIndex + 1));
  result = result.replace(
    /<span[^>]*data-merge-field="MergeRecordNumber"[^>]*>.*?<\/span>/gi,
    String(recordIndex + 1)
  );

  // Strip NextRecord tokens if merging single page for recipient
  result = result.replace(/«NextRecord»\s*/g, '');
  result = result.replace(/<span[^>]*data-merge-rule="NextRecord"[^>]*>.*?<\/span>\s*/gi, '');

  // IF Rules
  result = result.replace(
    /«IF:([^ ]+)\s+([^ ]+)\s+"([^"]*)"\s+\?\s+"([^"]*)"\s+:\s+"([^"]*)"»/g,
    (_, fName, op, compVal, thenT, elseT) => {
      return evaluateIfRule(recipient, fName, op, compVal, thenT, elseT, fieldMappings);
    }
  );

  // ASK / FILLIN
  result = result.replace(/«ASK:[^"]*"([^"]*)"\s*"([^"]*)"(?:\\o)?»/g, (_, _prompt, defVal) => defVal);
  result = result.replace(/«FILLIN:"([^"]*)"\s*"([^"]*)"(?:\\o)?»/g, (_, _prompt, defVal) => defVal);

  // Span-based merge fields: <span data-merge-field="FieldName">«FieldName»</span>
  result = result.replace(
    /<span[^>]*data-merge-field="([^"]+)"[^>]*>.*?<\/span>/gi,
    (match, fieldName) => {
      const val = getFieldFromRecipient(recipient, fieldName, fieldMappings);
      return val !== '' ? String(val) : match;
    }
  );

  // Text tokens: «FieldName»
  result = result.replace(/«([^»]+)»/g, (match, fieldName) => {
    const val = getFieldFromRecipient(recipient, fieldName, fieldMappings);
    return val !== '' ? String(val) : match;
  });

  return result;
}

/**
 * Merges multi-label sheets where «NextRecord» steps through consecutive recipients
 */
export function mergeMultiLabelHtml(
  templateHtml: string,
  recipients: RecipientItem[],
  startIndex: number = 0
): { mergedHtml: string; nextIndex: number } {
  if (typeof window === 'undefined' || !templateHtml.includes('<table')) {
    const rec = recipients[startIndex] || recipients[0];
    return {
      mergedHtml: rec ? mergeHtmlForRecipient(templateHtml, rec, startIndex, recipients.length) : templateHtml,
      nextIndex: startIndex + 1,
    };
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(templateHtml, 'text/html');
  const table = doc.querySelector('table');

  if (!table) {
    const rec = recipients[startIndex] || recipients[0];
    return {
      mergedHtml: rec ? mergeHtmlForRecipient(templateHtml, rec, startIndex, recipients.length) : templateHtml,
      nextIndex: startIndex + 1,
    };
  }

  const cells = Array.from(table.querySelectorAll('td, th'));
  let recIdx = startIndex;

  for (let i = 0; i < cells.length; i++) {
    const cell = cells[i];
    // Check if cell has NextRecord token
    const hasNext =
      cell.innerHTML.includes('«NextRecord»') ||
      cell.innerHTML.includes('data-merge-rule="NextRecord"');

    if (i > 0 && hasNext) {
      recIdx++;
    }

    if (recIdx < recipients.length) {
      const rec = recipients[recIdx];
      cell.innerHTML = mergeHtmlForRecipient(cell.innerHTML, rec, recIdx, recipients.length);
    } else {
      // Clean remaining cells if out of records
      cell.innerHTML = '';
    }
  }

  return {
    mergedHtml: doc.body.innerHTML,
    nextIndex: recIdx + 1,
  };
}
