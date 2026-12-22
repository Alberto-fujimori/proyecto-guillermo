module.exports = {
  async dashboard(serviceUrl) {
    const baseUrl = serviceUrl.replace(/\/$/, '');
    const response = await fetch(`${baseUrl}/api/dashboard`);
    if (!response.ok) {
      throw new Error(`El servicio Express respondio con HTTP ${response.status}`);
    }
    return response.json();
  }
};
