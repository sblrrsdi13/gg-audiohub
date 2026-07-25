export function fixCookieString(cookieStr: string): string {
  let lines = cookieStr.replace(/\\n/g, '\n').split('\n');
  if (lines.length > 0 && !lines[0].startsWith('# Netscape HTTP Cookie File')) {
    lines.unshift('# Netscape HTTP Cookie File');
    lines.unshift(''); // Optional spacing
  }
  
  return lines.map(line => {
    // Skip empty lines or comments (except the header which we already checked)
    if (!line || line.trim() === '' || (line.startsWith('#') && !line.startsWith('# Netscape'))) return line;
    
    const parts = line.split('\t');
    // Netscape cookie format has 7 fields.
    // If the domain starts with a dot, Python's cookiejar asserts that the second field (domain_specified) is TRUE.
    // Chrome extensions sometimes export it as FALSE, which crashes yt-dlp.
    if (parts.length >= 7 && parts[0].startsWith('.')) {
      parts[1] = 'TRUE';
    }
    return parts.join('\t');
  }).join('\n');
}
