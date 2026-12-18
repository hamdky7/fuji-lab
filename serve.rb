#!/usr/bin/env ruby
# Zero-dependency static HTTP server (avoids sendfile/copy_stream so it works everywhere on macOS)
require 'webrick'
require 'socket'

ROOT = File.expand_path(__dir__)
PORT = (ARGV[1] || ENV['PORT'] || 8765).to_i
BIND = ARGV[0] || ENV['BIND'] || '0.0.0.0'

MIME_TYPES = {
  '.html' => 'text/html; charset=utf-8',
  '.css' => 'text/css; charset=utf-8',
  '.js' => 'application/javascript; charset=utf-8',
  '.webmanifest' => 'application/manifest+json; charset=utf-8',
  '.json' => 'application/json; charset=utf-8',
  '.png' => 'image/png',
  '.jpg' => 'image/jpeg',
  '.svg' => 'image/svg+xml'
}.freeze

server = WEBrick::HTTPServer.new(Port: PORT, BindAddress: BIND)

server.mount_proc('/') do |req, res|
  rel = req.path == '/' ? '/index.html' : req.path
  rel = rel.split('?').first
  clean = File.expand_path(File.join(ROOT, rel))
  unless clean.start_with?(ROOT) && File.file?(clean)
    res.status = 404
    res.body = 'Not Found'
    next
  end
  ext = File.extname(clean).downcase
  res.status = 200
  res['Content-Type'] = MIME_TYPES[ext] || 'application/octet-stream'
  res['Cache-Control'] = 'no-cache'
  res.body = File.binread(clean)
end

trap('INT') { server.shutdown }
trap('TERM') { server.shutdown }

puts "FUJI LAB local: http://127.0.0.1:#{PORT}/"
if BIND == '0.0.0.0'
  lan_ips = Socket.ip_address_list.select { |a| a.ipv4? && !a.ipv4_loopback? }.map(&:ip_address)
  lan_ips.each { |ip| puts "FUJI LAB iPhone (同 Wi-Fi 請開這行): http://#{ip}:#{PORT}/" }
end
server.start
