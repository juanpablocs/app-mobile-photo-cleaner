Pod::Spec.new do |s|
  s.name           = 'PhotoScanner'
  s.version        = '1.0.0'
  s.summary        = 'Native photo library scanning: exact/similar duplicates and blur detection'
  s.description    = 'PhotoKit + Vision based scanner for exact duplicates (SHA256), similar photos (VNGenerateImageFeaturePrintRequest) and blurry photos (Laplacian variance).'
  s.author         = 'app-cleaner'
  s.homepage       = 'https://docs.expo.dev/modules/'
  s.platforms      = {
    :ios => '16.4'
  }
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
  }

  s.source_files = "**/*.{h,m,mm,swift,hpp,cpp}"
end
