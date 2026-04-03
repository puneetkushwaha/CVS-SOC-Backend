import { playbooksApi } from './api';

export const playbookService = {
  getPlaybookContent: async (playbookId) => {
    const response = await playbooksApi.getContent(playbookId);
    return response.data;
  },

  downloadPlaybook: async (playbookId, playbookName) => {
    const response = await playbooksApi.download(playbookId);
    
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    
    const fileName = `${playbookName || playbookId}.docx`;
    link.setAttribute('download', fileName);
    
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  extractTableOfContents: (htmlContent) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    const headings = doc.querySelectorAll('h1, h2, h3, h4, h5, h6');
    
    const toc = [];
    headings.forEach((heading, index) => {
      const text = heading.textContent.trim();
      const level = parseInt(heading.tagName.charAt(1));
      if (text) {
        toc.push({
          id: `section-${index}`,
          text,
          level
        });
      }
    });
    
    return toc;
  },

  getSectionHeadings: (htmlContent) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlContent, 'text/html');
    const headings = doc.querySelectorAll('h1, h2, h3');
    
    const sections = [];
    headings.forEach((heading, index) => {
      const text = heading.textContent.trim().toLowerCase().replace(/\s+/g, '-');
      if (text) {
        sections.push({
          id: text,
          text: heading.textContent.trim(),
          level: heading.tagName
        });
      }
    });
    
    return sections;
  }
};

export default playbookService;
