import UIKit
import React
import React_RCTAppDelegate

@main
class AppDelegate: RCTAppDelegate {

  override func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    self.moduleName = "crewingo"
    self.initialProps = [:]

    // Initialize React Native
    let success = super.application(application, didFinishLaunchingWithOptions: launchOptions)

    DispatchQueue.main.async {
      let rootView = self.window.rootViewController?.view
    }

    return success
  }

  override func sourceURL(for bridge: RCTBridge) -> URL? {
    return self.bundleURL()
  }

  override func bundleURL() -> URL? {
    #if DEBUG
    return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
    #else
    return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
    #endif
  }
}
