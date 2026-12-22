Bridgetown.configure do |config|
  url "https://emiliano.dellacasa.me"
  template_engine "erb"
  timezone "Europe/Rome"

  collections do
    posts do
      permalink "/posts/:slug/"
    end
  end

  config.defaults << {
    scope: { collection: :posts },
    values: { layout: :post }
  }
end
