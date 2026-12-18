/* Registration lives only in the standalone chrome. The site copy is part
   of the site's own app and must not register a competing worker. */
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(function () {});
  });
}
