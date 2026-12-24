// Runs in CloudFront before each request: one address per page, and folders map to index.html.
function handler(event) {
  var request = event.request;
  var host = request.headers.host ? request.headers.host.value : "";
  var uri = request.uri;
  var isPage = !uri.split("/").pop().includes(".");
  var target = isPage && !uri.endsWith("/") ? uri + "/" : uri;

  if (host.startsWith("www.")) return redirect("https://" + host.slice(4) + target);
  // A leading "//" would be read as another website's address.
  if (target !== uri) return redirect(target.replace(/^[/\\]+/, "/"));

  if (isPage) request.uri = uri + "index.html";
  return request;
}

function redirect(location) {
  return {
    statusCode: 301,
    statusDescription: "Moved Permanently",
    headers: { location: { value: location } },
  };
}
