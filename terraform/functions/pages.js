// CloudFront viewer-request function for the site's own pages: the bucket
// only has files, so serve index.html for a puzzle's address, /yyyy-MM-dd
// (src/AppContainer.tsx), send /builder to /builder/ and serve its
// index.html. Everything else passes through unchanged.
function handler(event) {
  var request = event.request;
  if (request.uri === "/builder") {
    return {
      statusCode: 301,
      statusDescription: "Moved Permanently",
      headers: { location: { value: "/builder/" } },
    };
  }
  if (request.uri === "/builder/") {
    request.uri = "/builder/index.html";
  }
  if (/^\/\d{4}-\d{2}-\d{2}\/?$/.test(request.uri)) {
    request.uri = "/index.html";
  }
  return request;
}
