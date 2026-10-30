export const getPageContent = async (pageId) => {
  try {
    const response = await fetch(`/api/content?pageId=${pageId}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching content:', error);
    return { sections: [] };
  }
};

export const updatePageContent = async (pageId, content) => {
  try {
    await fetch('/api/content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pageId,
        action: 'updatePage',
        data: content
      }),
    });
  } catch (error) {
    console.error('Error updating page content:', error);
    throw error;
  }
};

export const updateSection = async (pageId, sectionId, updatedSection) => {
  try {
    await fetch('/api/content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pageId,
        sectionId,
        action: 'update',
        data: updatedSection
      }),
    });
  } catch (error) {
    console.error('Error updating section:', error);
    throw error;
  }
};

export const addSection = async (pageId, newSection) => {
  try {
    await fetch('/api/content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pageId,
        action: 'add',
        data: newSection
      }),
    });
  } catch (error) {
    console.error('Error adding section:', error);
    throw error;
  }
};

export const deleteSection = async (pageId, sectionId) => {
  try {
    await fetch('/api/content', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        pageId,
        sectionId,
        action: 'delete'
      }),
    });
  } catch (error) {
    console.error('Error deleting section:', error);
    throw error;
  }
}; 