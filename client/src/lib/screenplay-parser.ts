import { Patterns } from './patterns';

// Helper function to escape HTML content to prevent XSS
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export function parseAndFormat(text: string): string {
  if (!text) return '';
  
  const lines = text.split('\n');
  let formattedHTML = '';
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) {
      formattedHTML += '<div class="action"><br></div>';
      continue;
    }
    
    // Basmala detection
    if (Patterns.basmala.test(line)) {
      formattedHTML += `<div class="basmala">${escapeHtml(line)}</div>`;
    }
    // Scene header detection
    else if (Patterns.sceneHeaderPrefix.test(line)) {
      const parts = line.split(/[\s-]+/);
      const sceneNum = parts.slice(0, 2).join(' ');
      const timeLocation = parts.slice(2, 4).join(' - ');
      let place = parts.slice(4).join(' ');
      
      // Check if place is empty and next line exists (scene header spanning two lines)
      if (!place && i + 1 < lines.length && lines[i + 1].trim() && 
          !Patterns.sceneHeaderPrefix.test(lines[i + 1].trim()) &&
          !Patterns.characterNames.test(lines[i + 1].trim())) {
        i++;
        place = lines[i].trim();
      }
      
      formattedHTML += `
        <div class="scene-header-container">
          <div class="scene-header-top-line">
            <span class="scene-header-1">${escapeHtml(sceneNum)}</span>
            <span class="scene-header-2">${escapeHtml(timeLocation)}</span>
          </div>
          <div class="scene-header-3">${escapeHtml(place)}</div>
        </div>`;
    }
    // Transition detection
    else if (Patterns.transitions.test(line)) {
      formattedHTML += `<div class="transition">${escapeHtml(line)}</div>`;
    }
    // Character name detection
    else if (Patterns.characterNames.test(line)) {
      let dialogueBlock = `<div class="dialogue-block">`;
      dialogueBlock += `<div class="character-name">${escapeHtml(line.replace(':', ''))}</div>`;
      
      // Check for parenthetical in next line
      if (i + 1 < lines.length && Patterns.parenShaped.test(lines[i + 1].trim())) {
        i++;
        dialogueBlock += `<div class="parenthetical">${escapeHtml(lines[i].trim())}</div>`;
      }
      
      // Get dialogue text from next lines until empty line or new element
      while (i + 1 < lines.length && lines[i + 1].trim() && 
             !Patterns.sceneHeaderPrefix.test(lines[i + 1].trim()) &&
             !Patterns.transitions.test(lines[i + 1].trim()) &&
             !Patterns.characterNames.test(lines[i + 1].trim())) {
        i++;
        const dialogueLine = lines[i].trim();
        if (Patterns.parenShaped.test(dialogueLine)) {
          dialogueBlock += `<div class="parenthetical">${escapeHtml(dialogueLine)}</div>`;
        } else {
          dialogueBlock += `<div class="dialogue-text">${escapeHtml(dialogueLine)}</div>`;
        }
      }
      
      dialogueBlock += `</div>`;
      formattedHTML += dialogueBlock;
    }
    // Default to action
    else {
      formattedHTML += `<div class="action">${escapeHtml(line)}</div>`;
    }
  }
  
  return formattedHTML;
}

export function extractPlainText(html: string): string {
  // Remove HTML tags and return plain text
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

export function countElements(text: string) {
  const lines = text.split('\n');
  const scenes = lines.filter(line => Patterns.sceneHeaderPrefix.test(line.trim())).length;
  const characters = lines.filter(line => Patterns.characterNames.test(line.trim())).length;
  const transitions = lines.filter(line => Patterns.transitions.test(line.trim())).length;
  const words = text.trim().split(/\s+/).filter(word => word.length > 0).length;
  const pages = Math.max(1, Math.ceil(words / 250));
  
  return { scenes, words, pages, characters, transitions };
}
