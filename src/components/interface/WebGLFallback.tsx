export default function WebGLFallback() {
  return (
    <div className="webgl-fallback">
      <h1>NEREID / HADAL FRONTIER</h1>
      <p>
        This expedition needs WebGL to render the underwater environment. Your
        browser or device did not provide a WebGL context. Try a current version
        of Chrome, Edge, Firefox or Safari with hardware acceleration enabled, or
        open the experience on a different device.
      </p>
      <p style={{ fontSize: 11 }}>
        No data was sent anywhere. The entire experience runs locally in your browser.
      </p>
    </div>
  );
}
