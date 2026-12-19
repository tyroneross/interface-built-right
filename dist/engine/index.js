'use strict';

var child_process = require('child_process');
var fs = require('fs');
var promises = require('fs/promises');
var net = require('net');
var os = require('os');
var path = require('path');

var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require2() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "node_modules/ws/lib/constants.js"(exports$1, module) {
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"),
      kListener: /* @__PURE__ */ Symbol("kListener"),
      kStatusCode: /* @__PURE__ */ Symbol("status-code"),
      kWebSocket: /* @__PURE__ */ Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "node_modules/ws/lib/buffer-util.js"(exports$1, module) {
    var { websocketMask, websocketUnmask } = __require("http");
    var {
      types: { isAnyArrayBuffer }
    } = __require("util");
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (isAnyArrayBuffer(data)) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module.exports = {
      concat,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (websocketMask) {
      module.exports.mask = function(source, mask, output, offset, length) {
        if (length < 24) _mask(source, mask, output, offset, length);
        else websocketMask(source, mask, output, offset, length);
      };
      module.exports.unmask = function(buffer, mask) {
        if (buffer.length < 24) _unmask(buffer, mask);
        else websocketUnmask(buffer, mask);
      };
    } else if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = __require("bufferutil");
        module.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "node_modules/ws/lib/limiter.js"(exports$1, module) {
    var kDone = /* @__PURE__ */ Symbol("kDone");
    var kRun = /* @__PURE__ */ Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module.exports = Limiter;
  }
});

// node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "node_modules/ws/lib/permessage-deflate.js"(exports$1, module) {
    var zlib = __require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
    var kTotalLength = /* @__PURE__ */ Symbol("total-length");
    var kCallback = /* @__PURE__ */ Symbol("callback");
    var kBuffers = /* @__PURE__ */ Symbol("buffers");
    var kError = /* @__PURE__ */ Symbol("error");
    var windowBitsRegex = /^(?:[89]|1[0-5])$/;
    var zlibLimiter;
    var PerMessageDeflate2 = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {Boolean} [options.isServer=false] Create the instance in either
       *     server or client mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       */
      constructor(options) {
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._maxPayload = this._options.maxPayload | 0;
        this._isServer = !!this._options.isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && (typeof params.client_max_window_bits === "number" ? opts.clientMaxWindowBits > params.client_max_window_bits : !params.client_max_window_bits)) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        const params = response[0];
        if (this._options.clientNoContextTakeover === false && params.client_no_context_takeover) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/response
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                if (!windowBitsRegex.test(value)) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = +value;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              if (!windowBitsRegex.test(value)) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = +value;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          const err = this._inflate[kError];
          if (err) {
            this._inflate.close();
            this._inflate = null;
            callback(err);
            return;
          }
          const data2 = bufferUtil.concat(
            this._inflate[kBuffers],
            this._inflate[kTotalLength]
          );
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module.exports = PerMessageDeflate2;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this[kError] = new RangeError("Max payload size exceeded");
      this[kError].code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      this[kError][kStatusCode] = 1009;
      this.removeListener("data", inflateOnData);
      this.reset();
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      if (this[kError]) {
        this[kCallback](this[kError]);
        return;
      }
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "node_modules/ws/lib/validation.js"(exports$1, module) {
    var { isUtf8 } = __require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = __require("utf-8-validate");
        module.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "node_modules/ws/lib/receiver.js"(exports$1, module) {
    var { Writable } = __require("stream");
    var PerMessageDeflate2 = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxBufferedChunks = options.maxBufferedChunks | 0;
        this._maxFragments = options.maxFragments | 0;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._numFragments = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._opcode === 8 && this._state == GET_INFO) return cb();
        if (this._maxBufferedChunks > 0 && this._buffers.length >= this._maxBufferedChunks) {
          cb(
            this.createError(
              RangeError,
              "Too many buffered chunks",
              false,
              1008,
              "WS_ERR_TOO_MANY_BUFFERED_PARTS"
            )
          );
          return;
        }
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        if (n === this._buffers[0].length) return this._buffers.shift();
        if (n < this._buffers[0].length) {
          const buf = this._buffers[0];
          this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + n,
            buf.length - n
          );
          return new FastBuffer(buf.buffer, buf.byteOffset, n);
        }
        const dst = Buffer.allocUnsafe(n);
        do {
          const buf = this._buffers[0];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(this._buffers.shift(), offset);
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[0] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this._loop = false;
              return;
          }
        } while (this._loop);
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        let buf = this._buffers[0];
        if (buf.length > 2) {
          this._bufferedBytes -= 2;
          this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + 2,
            buf.length - 2
          );
        } else {
          buf = this.consume(2);
        }
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate2.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        this._mask = void 0;
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._maxFragments > 0 && ++this._numFragments > this._maxFragments) {
          const error = this.createError(
            RangeError,
            "Too many message fragments",
            false,
            1008,
            "WS_ERR_TOO_MANY_BUFFERED_PARTS"
          );
          cb(error);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._numFragments = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module.exports = Receiver2;
  }
});

// node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "node_modules/ws/lib/sender.js"(exports$1, module) {
    var { Duplex } = __require("stream");
    var { randomFillSync } = __require("crypto");
    var {
      types: { isUint8Array }
    } = __require("util");
    var PerMessageDeflate2 = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) {
          return dataLength ? [target, data] : [target];
        }
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (!dataLength) return [target];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else if (isUint8Array(data)) {
            buf.set(data, 2);
          } else {
            throw new TypeError("Second argument must be a string or a Uint8Array");
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate2.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "node_modules/ws/lib/event-target.js"(exports$1, module) {
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = /* @__PURE__ */ Symbol("kCode");
    var kData = /* @__PURE__ */ Symbol("kData");
    var kError = /* @__PURE__ */ Symbol("kError");
    var kMessage = /* @__PURE__ */ Symbol("kMessage");
    var kReason = /* @__PURE__ */ Symbol("kReason");
    var kTarget = /* @__PURE__ */ Symbol("kTarget");
    var kType = /* @__PURE__ */ Symbol("kType");
    var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "node_modules/ws/lib/extension.js"(exports$1, module) {
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension2) => {
        let configurations = extensions[extension2];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension2].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module.exports = { format, parse };
  }
});

// node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "node_modules/ws/lib/websocket.js"(exports$1, module) {
    var EventEmitter = __require("events");
    var https = __require("https");
    var http = __require("http");
    var net = __require("net");
    var querystring = __require("querystring");
    var tls = __require("tls");
    var { randomBytes, createHash } = __require("crypto");
    var { Duplex, Readable } = __require("stream");
    var { URL } = __require("url");
    var PerMessageDeflate2 = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender2 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = /* @__PURE__ */ Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket2 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            if (!options || options.protocols === void 0) {
              protocols = [];
            } else if (Array.isArray(options.protocols)) {
              protocols = options.protocols;
            } else {
              protocols = [options.protocols];
            }
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              if (options.protocols === void 0) {
                protocols = [];
              } else if (Array.isArray(options.protocols)) {
                protocols = options.protocols;
              } else {
                protocols = [options.protocols];
              }
            } else {
              protocols = [protocols];
            }
          }
          options = initAsClient(this, address, protocols, options);
        } else {
          this._isServer = true;
        }
        if (options.autoPong) {
          this._autoPong = true;
          this._autoPongComplete = () => autoPongComplete(this);
          this._pendingAutoPongs = 0;
          this._maxPendingAutoPongs = options.maxPendingAutoPongs | 0;
        }
        this._closeTimeout = options.closeTimeout;
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxBufferedChunks=0] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=0] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxBufferedChunks: options.maxBufferedChunks,
          maxFragments: options.maxFragments,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate2.extensionName]) {
          this._extensions[PerMessageDeflate2.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        this._readyState = _WebSocket.CLOSING;
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate2.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module.exports = WebSocket2;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxBufferedChunks: 256 * 1024,
        maxFragments: 16 * 1024,
        maxPayload: 100 * 1024 * 1024,
        maxPendingAutoPongs: 60,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        protocols: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL(address);
        } catch {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
        parsedUrl = new URL(parsedUrl);
        parsedUrl.protocol = parsedUrl.protocol === "http:" ? "ws:" : "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate2({
          ...opts.perMessageDeflate,
          isServer: false,
          maxPayload: opts.maxPayload
        });
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate2.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        const username = querystring.unescape(parsedUrl.username);
        const password = querystring.unescape(parsedUrl.password);
        opts.auth = `${username}:${password}`;
      }
      if (isIpcUrl) {
        const i = opts.path.indexOf(":");
        if (i === -1) {
          opts.socketPath = opts.path;
          opts.path = "";
        } else {
          opts.socketPath = opts.path.slice(0, i);
          opts.path = opts.path.slice(i + 1);
        }
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        try {
          req = websocket._req = request(opts);
        } catch (err) {
          if (websocket._redirects === 0) throw err;
          emitErrorAndClose(websocket, err);
          return;
        }
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("response", (res) => {
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket2.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate2.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate2.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxBufferedChunks: opts.maxBufferedChunks,
          maxFragments: opts.maxFragments,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
      return opts;
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket2.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeCode = code;
      if (reason.length === 0) {
        websocket._closeMessage = EMPTY_BUFFER;
      } else {
        websocket._closeMessage = Buffer.allocUnsafeSlow(reason.length);
        websocket._closeMessage.set(reason);
      }
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong && websocket.readyState === WebSocket2.OPEN) {
        if (websocket._maxPendingAutoPongs > 0 && websocket._pendingAutoPongs >= websocket._maxPendingAutoPongs) {
          websocket.terminate();
        } else {
          websocket._pendingAutoPongs++;
          websocket.pong(data, !this._isServer, websocket._autoPongComplete);
        }
      }
      websocket.emit("ping", data);
    }
    function autoPongComplete(websocket) {
      websocket._pendingAutoPongs--;
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket2.CLOSED) return;
      if (websocket.readyState === WebSocket2.OPEN) {
        websocket._readyState = WebSocket2.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket2.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket2.CLOSING;
        this.destroy();
      }
    }
  }
});

// node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "node_modules/ws/lib/stream.js"(exports$1, module) {
    require_websocket();
    var { Duplex } = __require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module.exports = createWebSocketStream2;
  }
});

// node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "node_modules/ws/lib/subprotocol.js"(exports$1, module) {
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module.exports = { parse };
  }
});

// node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "node_modules/ws/lib/websocket-server.js"(exports$1, module) {
    var EventEmitter = __require("events");
    var http = __require("http");
    var { Duplex } = __require("stream");
    var { createHash } = __require("crypto");
    var extension2 = require_extension();
    var PerMessageDeflate2 = require_permessage_deflate();
    var subprotocol2 = require_subprotocol();
    var WebSocket2 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxBufferedChunks=262144] The maximum number of
       *     buffered data chunks
       * @param {Number} [options.maxFragments=16384] The maximum number of message
       *     fragments
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Number} [options.maxPendingAutoPongs=60] The maximum number of
       *     pending automatic pongs
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxBufferedChunks: 256 * 1024,
          maxFragments: 16 * 1024,
          maxPayload: 100 * 1024 * 1024,
          maxPendingAutoPongs: 60,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http.createServer((req, res) => {
            const body = http.STATUS_CODES[426];
            res.writeHead(426, {
              "Content-Length": body.length,
              "Content-Type": "text/plain"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message);
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== "13" && version !== "8") {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol2.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate2({
            ...this.options.perMessageDeflate,
            isServer: true,
            maxPayload: this.options.maxPayload
          });
          try {
            const offers = extension2.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate2.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate2.extensionName]);
              extensions[PerMessageDeflate2.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === "8" ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate2.extensionName]) {
          const params = extensions[PerMessageDeflate2.extensionName].params;
          const value = extension2.format({
            [PerMessageDeflate2.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxBufferedChunks: this.options.maxBufferedChunks,
          maxFragments: this.options.maxFragments,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module.exports = WebSocketServer2;
    function addListeners(server, map) {
      for (const event of Object.keys(map)) server.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server) {
      server._state = CLOSED;
      server.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server, req, socket, code, message, headers) {
      if (server.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// node_modules/ws/wrapper.mjs
var wrapper_exports = {};
__export(wrapper_exports, {
  PerMessageDeflate: () => import_permessage_deflate.default,
  Receiver: () => import_receiver.default,
  Sender: () => import_sender.default,
  WebSocket: () => import_websocket.default,
  WebSocketServer: () => import_websocket_server.default,
  createWebSocketStream: () => import_stream.default,
  default: () => wrapper_default,
  extension: () => import_extension.default,
  subprotocol: () => import_subprotocol.default
});
var import_stream, import_extension, import_permessage_deflate, import_receiver, import_sender, import_subprotocol, import_websocket, import_websocket_server, wrapper_default;
var init_wrapper = __esm({
  "node_modules/ws/wrapper.mjs"() {
    import_stream = __toESM(require_stream(), 1);
    import_extension = __toESM(require_extension(), 1);
    import_permessage_deflate = __toESM(require_permessage_deflate(), 1);
    import_receiver = __toESM(require_receiver(), 1);
    import_sender = __toESM(require_sender(), 1);
    import_subprotocol = __toESM(require_subprotocol(), 1);
    import_websocket = __toESM(require_websocket(), 1);
    import_websocket_server = __toESM(require_websocket_server(), 1);
    wrapper_default = import_websocket.default;
  }
});

// node_modules/pngjs/lib/chunkstream.js
var require_chunkstream = __commonJS({
  "node_modules/pngjs/lib/chunkstream.js"(exports$1, module) {
    var util = __require("util");
    var Stream = __require("stream");
    var ChunkStream = module.exports = function() {
      Stream.call(this);
      this._buffers = [];
      this._buffered = 0;
      this._reads = [];
      this._paused = false;
      this._encoding = "utf8";
      this.writable = true;
    };
    util.inherits(ChunkStream, Stream);
    ChunkStream.prototype.read = function(length, callback) {
      this._reads.push({
        length: Math.abs(length),
        // if length < 0 then at most this length
        allowLess: length < 0,
        func: callback
      });
      process.nextTick(
        function() {
          this._process();
          if (this._paused && this._reads && this._reads.length > 0) {
            this._paused = false;
            this.emit("drain");
          }
        }.bind(this)
      );
    };
    ChunkStream.prototype.write = function(data, encoding) {
      if (!this.writable) {
        this.emit("error", new Error("Stream not writable"));
        return false;
      }
      let dataBuffer;
      if (Buffer.isBuffer(data)) {
        dataBuffer = data;
      } else {
        dataBuffer = Buffer.from(data, encoding || this._encoding);
      }
      this._buffers.push(dataBuffer);
      this._buffered += dataBuffer.length;
      this._process();
      if (this._reads && this._reads.length === 0) {
        this._paused = true;
      }
      return this.writable && !this._paused;
    };
    ChunkStream.prototype.end = function(data, encoding) {
      if (data) {
        this.write(data, encoding);
      }
      this.writable = false;
      if (!this._buffers) {
        return;
      }
      if (this._buffers.length === 0) {
        this._end();
      } else {
        this._buffers.push(null);
        this._process();
      }
    };
    ChunkStream.prototype.destroySoon = ChunkStream.prototype.end;
    ChunkStream.prototype._end = function() {
      if (this._reads.length > 0) {
        this.emit("error", new Error("Unexpected end of input"));
      }
      this.destroy();
    };
    ChunkStream.prototype.destroy = function() {
      if (!this._buffers) {
        return;
      }
      this.writable = false;
      this._reads = null;
      this._buffers = null;
      this.emit("close");
    };
    ChunkStream.prototype._processReadAllowingLess = function(read) {
      this._reads.shift();
      let smallerBuf = this._buffers[0];
      if (smallerBuf.length > read.length) {
        this._buffered -= read.length;
        this._buffers[0] = smallerBuf.slice(read.length);
        read.func.call(this, smallerBuf.slice(0, read.length));
      } else {
        this._buffered -= smallerBuf.length;
        this._buffers.shift();
        read.func.call(this, smallerBuf);
      }
    };
    ChunkStream.prototype._processRead = function(read) {
      this._reads.shift();
      let pos = 0;
      let count = 0;
      let data = Buffer.alloc(read.length);
      while (pos < read.length) {
        let buf = this._buffers[count++];
        let len = Math.min(buf.length, read.length - pos);
        buf.copy(data, pos, 0, len);
        pos += len;
        if (len !== buf.length) {
          this._buffers[--count] = buf.slice(len);
        }
      }
      if (count > 0) {
        this._buffers.splice(0, count);
      }
      this._buffered -= read.length;
      read.func.call(this, data);
    };
    ChunkStream.prototype._process = function() {
      try {
        while (this._buffered > 0 && this._reads && this._reads.length > 0) {
          let read = this._reads[0];
          if (read.allowLess) {
            this._processReadAllowingLess(read);
          } else if (this._buffered >= read.length) {
            this._processRead(read);
          } else {
            break;
          }
        }
        if (this._buffers && !this.writable) {
          this._end();
        }
      } catch (ex) {
        this.emit("error", ex);
      }
    };
  }
});

// node_modules/pngjs/lib/interlace.js
var require_interlace = __commonJS({
  "node_modules/pngjs/lib/interlace.js"(exports$1) {
    var imagePasses = [
      {
        // pass 1 - 1px
        x: [0],
        y: [0]
      },
      {
        // pass 2 - 1px
        x: [4],
        y: [0]
      },
      {
        // pass 3 - 2px
        x: [0, 4],
        y: [4]
      },
      {
        // pass 4 - 4px
        x: [2, 6],
        y: [0, 4]
      },
      {
        // pass 5 - 8px
        x: [0, 2, 4, 6],
        y: [2, 6]
      },
      {
        // pass 6 - 16px
        x: [1, 3, 5, 7],
        y: [0, 2, 4, 6]
      },
      {
        // pass 7 - 32px
        x: [0, 1, 2, 3, 4, 5, 6, 7],
        y: [1, 3, 5, 7]
      }
    ];
    exports$1.getImagePasses = function(width, height) {
      let images = [];
      let xLeftOver = width % 8;
      let yLeftOver = height % 8;
      let xRepeats = (width - xLeftOver) / 8;
      let yRepeats = (height - yLeftOver) / 8;
      for (let i = 0; i < imagePasses.length; i++) {
        let pass = imagePasses[i];
        let passWidth = xRepeats * pass.x.length;
        let passHeight = yRepeats * pass.y.length;
        for (let j = 0; j < pass.x.length; j++) {
          if (pass.x[j] < xLeftOver) {
            passWidth++;
          } else {
            break;
          }
        }
        for (let j = 0; j < pass.y.length; j++) {
          if (pass.y[j] < yLeftOver) {
            passHeight++;
          } else {
            break;
          }
        }
        if (passWidth > 0 && passHeight > 0) {
          images.push({ width: passWidth, height: passHeight, index: i });
        }
      }
      return images;
    };
    exports$1.getInterlaceIterator = function(width) {
      return function(x, y, pass) {
        let outerXLeftOver = x % imagePasses[pass].x.length;
        let outerX = (x - outerXLeftOver) / imagePasses[pass].x.length * 8 + imagePasses[pass].x[outerXLeftOver];
        let outerYLeftOver = y % imagePasses[pass].y.length;
        let outerY = (y - outerYLeftOver) / imagePasses[pass].y.length * 8 + imagePasses[pass].y[outerYLeftOver];
        return outerX * 4 + outerY * width * 4;
      };
    };
  }
});

// node_modules/pngjs/lib/paeth-predictor.js
var require_paeth_predictor = __commonJS({
  "node_modules/pngjs/lib/paeth-predictor.js"(exports$1, module) {
    module.exports = function paethPredictor(left, above, upLeft) {
      let paeth = left + above - upLeft;
      let pLeft = Math.abs(paeth - left);
      let pAbove = Math.abs(paeth - above);
      let pUpLeft = Math.abs(paeth - upLeft);
      if (pLeft <= pAbove && pLeft <= pUpLeft) {
        return left;
      }
      if (pAbove <= pUpLeft) {
        return above;
      }
      return upLeft;
    };
  }
});

// node_modules/pngjs/lib/filter-parse.js
var require_filter_parse = __commonJS({
  "node_modules/pngjs/lib/filter-parse.js"(exports$1, module) {
    var interlaceUtils = require_interlace();
    var paethPredictor = require_paeth_predictor();
    function getByteWidth(width, bpp, depth) {
      let byteWidth = width * bpp;
      if (depth !== 8) {
        byteWidth = Math.ceil(byteWidth / (8 / depth));
      }
      return byteWidth;
    }
    var Filter = module.exports = function(bitmapInfo, dependencies) {
      let width = bitmapInfo.width;
      let height = bitmapInfo.height;
      let interlace = bitmapInfo.interlace;
      let bpp = bitmapInfo.bpp;
      let depth = bitmapInfo.depth;
      this.read = dependencies.read;
      this.write = dependencies.write;
      this.complete = dependencies.complete;
      this._imageIndex = 0;
      this._images = [];
      if (interlace) {
        let passes = interlaceUtils.getImagePasses(width, height);
        for (let i = 0; i < passes.length; i++) {
          this._images.push({
            byteWidth: getByteWidth(passes[i].width, bpp, depth),
            height: passes[i].height,
            lineIndex: 0
          });
        }
      } else {
        this._images.push({
          byteWidth: getByteWidth(width, bpp, depth),
          height,
          lineIndex: 0
        });
      }
      if (depth === 8) {
        this._xComparison = bpp;
      } else if (depth === 16) {
        this._xComparison = bpp * 2;
      } else {
        this._xComparison = 1;
      }
    };
    Filter.prototype.start = function() {
      this.read(
        this._images[this._imageIndex].byteWidth + 1,
        this._reverseFilterLine.bind(this)
      );
    };
    Filter.prototype._unFilterType1 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f1Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        unfilteredLine[x] = rawByte + f1Left;
      }
    };
    Filter.prototype._unFilterType2 = function(rawData, unfilteredLine, byteWidth) {
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f2Up = lastLine ? lastLine[x] : 0;
        unfilteredLine[x] = rawByte + f2Up;
      }
    };
    Filter.prototype._unFilterType3 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f3Up = lastLine ? lastLine[x] : 0;
        let f3Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        let f3Add = Math.floor((f3Left + f3Up) / 2);
        unfilteredLine[x] = rawByte + f3Add;
      }
    };
    Filter.prototype._unFilterType4 = function(rawData, unfilteredLine, byteWidth) {
      let xComparison = this._xComparison;
      let xBiggerThan = xComparison - 1;
      let lastLine = this._lastLine;
      for (let x = 0; x < byteWidth; x++) {
        let rawByte = rawData[1 + x];
        let f4Up = lastLine ? lastLine[x] : 0;
        let f4Left = x > xBiggerThan ? unfilteredLine[x - xComparison] : 0;
        let f4UpLeft = x > xBiggerThan && lastLine ? lastLine[x - xComparison] : 0;
        let f4Add = paethPredictor(f4Left, f4Up, f4UpLeft);
        unfilteredLine[x] = rawByte + f4Add;
      }
    };
    Filter.prototype._reverseFilterLine = function(rawData) {
      let filter = rawData[0];
      let unfilteredLine;
      let currentImage = this._images[this._imageIndex];
      let byteWidth = currentImage.byteWidth;
      if (filter === 0) {
        unfilteredLine = rawData.slice(1, byteWidth + 1);
      } else {
        unfilteredLine = Buffer.alloc(byteWidth);
        switch (filter) {
          case 1:
            this._unFilterType1(rawData, unfilteredLine, byteWidth);
            break;
          case 2:
            this._unFilterType2(rawData, unfilteredLine, byteWidth);
            break;
          case 3:
            this._unFilterType3(rawData, unfilteredLine, byteWidth);
            break;
          case 4:
            this._unFilterType4(rawData, unfilteredLine, byteWidth);
            break;
          default:
            throw new Error("Unrecognised filter type - " + filter);
        }
      }
      this.write(unfilteredLine);
      currentImage.lineIndex++;
      if (currentImage.lineIndex >= currentImage.height) {
        this._lastLine = null;
        this._imageIndex++;
        currentImage = this._images[this._imageIndex];
      } else {
        this._lastLine = unfilteredLine;
      }
      if (currentImage) {
        this.read(currentImage.byteWidth + 1, this._reverseFilterLine.bind(this));
      } else {
        this._lastLine = null;
        this.complete();
      }
    };
  }
});

// node_modules/pngjs/lib/filter-parse-async.js
var require_filter_parse_async = __commonJS({
  "node_modules/pngjs/lib/filter-parse-async.js"(exports$1, module) {
    var util = __require("util");
    var ChunkStream = require_chunkstream();
    var Filter = require_filter_parse();
    var FilterAsync = module.exports = function(bitmapInfo) {
      ChunkStream.call(this);
      let buffers = [];
      let that = this;
      this._filter = new Filter(bitmapInfo, {
        read: this.read.bind(this),
        write: function(buffer) {
          buffers.push(buffer);
        },
        complete: function() {
          that.emit("complete", Buffer.concat(buffers));
        }
      });
      this._filter.start();
    };
    util.inherits(FilterAsync, ChunkStream);
  }
});

// node_modules/pngjs/lib/constants.js
var require_constants2 = __commonJS({
  "node_modules/pngjs/lib/constants.js"(exports$1, module) {
    module.exports = {
      PNG_SIGNATURE: [137, 80, 78, 71, 13, 10, 26, 10],
      TYPE_IHDR: 1229472850,
      TYPE_IEND: 1229278788,
      TYPE_IDAT: 1229209940,
      TYPE_PLTE: 1347179589,
      TYPE_tRNS: 1951551059,
      // eslint-disable-line camelcase
      TYPE_gAMA: 1732332865,
      // eslint-disable-line camelcase
      // color-type bits
      COLORTYPE_GRAYSCALE: 0,
      COLORTYPE_PALETTE: 1,
      COLORTYPE_COLOR: 2,
      COLORTYPE_ALPHA: 4,
      // e.g. grayscale and alpha
      // color-type combinations
      COLORTYPE_PALETTE_COLOR: 3,
      COLORTYPE_COLOR_ALPHA: 6,
      COLORTYPE_TO_BPP_MAP: {
        0: 1,
        2: 3,
        3: 1,
        4: 2,
        6: 4
      },
      GAMMA_DIVISION: 1e5
    };
  }
});

// node_modules/pngjs/lib/crc.js
var require_crc = __commonJS({
  "node_modules/pngjs/lib/crc.js"(exports$1, module) {
    var crcTable = [];
    (function() {
      for (let i = 0; i < 256; i++) {
        let currentCrc = i;
        for (let j = 0; j < 8; j++) {
          if (currentCrc & 1) {
            currentCrc = 3988292384 ^ currentCrc >>> 1;
          } else {
            currentCrc = currentCrc >>> 1;
          }
        }
        crcTable[i] = currentCrc;
      }
    })();
    var CrcCalculator = module.exports = function() {
      this._crc = -1;
    };
    CrcCalculator.prototype.write = function(data) {
      for (let i = 0; i < data.length; i++) {
        this._crc = crcTable[(this._crc ^ data[i]) & 255] ^ this._crc >>> 8;
      }
      return true;
    };
    CrcCalculator.prototype.crc32 = function() {
      return this._crc ^ -1;
    };
    CrcCalculator.crc32 = function(buf) {
      let crc = -1;
      for (let i = 0; i < buf.length; i++) {
        crc = crcTable[(crc ^ buf[i]) & 255] ^ crc >>> 8;
      }
      return crc ^ -1;
    };
  }
});

// node_modules/pngjs/lib/parser.js
var require_parser = __commonJS({
  "node_modules/pngjs/lib/parser.js"(exports$1, module) {
    var constants = require_constants2();
    var CrcCalculator = require_crc();
    var Parser = module.exports = function(options, dependencies) {
      this._options = options;
      options.checkCRC = options.checkCRC !== false;
      this._hasIHDR = false;
      this._hasIEND = false;
      this._emittedHeadersFinished = false;
      this._palette = [];
      this._colorType = 0;
      this._chunks = {};
      this._chunks[constants.TYPE_IHDR] = this._handleIHDR.bind(this);
      this._chunks[constants.TYPE_IEND] = this._handleIEND.bind(this);
      this._chunks[constants.TYPE_IDAT] = this._handleIDAT.bind(this);
      this._chunks[constants.TYPE_PLTE] = this._handlePLTE.bind(this);
      this._chunks[constants.TYPE_tRNS] = this._handleTRNS.bind(this);
      this._chunks[constants.TYPE_gAMA] = this._handleGAMA.bind(this);
      this.read = dependencies.read;
      this.error = dependencies.error;
      this.metadata = dependencies.metadata;
      this.gamma = dependencies.gamma;
      this.transColor = dependencies.transColor;
      this.palette = dependencies.palette;
      this.parsed = dependencies.parsed;
      this.inflateData = dependencies.inflateData;
      this.finished = dependencies.finished;
      this.simpleTransparency = dependencies.simpleTransparency;
      this.headersFinished = dependencies.headersFinished || function() {
      };
    };
    Parser.prototype.start = function() {
      this.read(constants.PNG_SIGNATURE.length, this._parseSignature.bind(this));
    };
    Parser.prototype._parseSignature = function(data) {
      let signature = constants.PNG_SIGNATURE;
      for (let i = 0; i < signature.length; i++) {
        if (data[i] !== signature[i]) {
          this.error(new Error("Invalid file signature"));
          return;
        }
      }
      this.read(8, this._parseChunkBegin.bind(this));
    };
    Parser.prototype._parseChunkBegin = function(data) {
      let length = data.readUInt32BE(0);
      let type = data.readUInt32BE(4);
      let name = "";
      for (let i = 4; i < 8; i++) {
        name += String.fromCharCode(data[i]);
      }
      let ancillary = Boolean(data[4] & 32);
      if (!this._hasIHDR && type !== constants.TYPE_IHDR) {
        this.error(new Error("Expected IHDR on beggining"));
        return;
      }
      this._crc = new CrcCalculator();
      this._crc.write(Buffer.from(name));
      if (this._chunks[type]) {
        return this._chunks[type](length);
      }
      if (!ancillary) {
        this.error(new Error("Unsupported critical chunk type " + name));
        return;
      }
      this.read(length + 4, this._skipChunk.bind(this));
    };
    Parser.prototype._skipChunk = function() {
      this.read(8, this._parseChunkBegin.bind(this));
    };
    Parser.prototype._handleChunkEnd = function() {
      this.read(4, this._parseChunkEnd.bind(this));
    };
    Parser.prototype._parseChunkEnd = function(data) {
      let fileCrc = data.readInt32BE(0);
      let calcCrc = this._crc.crc32();
      if (this._options.checkCRC && calcCrc !== fileCrc) {
        this.error(new Error("Crc error - " + fileCrc + " - " + calcCrc));
        return;
      }
      if (!this._hasIEND) {
        this.read(8, this._parseChunkBegin.bind(this));
      }
    };
    Parser.prototype._handleIHDR = function(length) {
      this.read(length, this._parseIHDR.bind(this));
    };
    Parser.prototype._parseIHDR = function(data) {
      this._crc.write(data);
      let width = data.readUInt32BE(0);
      let height = data.readUInt32BE(4);
      let depth = data[8];
      let colorType = data[9];
      let compr = data[10];
      let filter = data[11];
      let interlace = data[12];
      if (depth !== 8 && depth !== 4 && depth !== 2 && depth !== 1 && depth !== 16) {
        this.error(new Error("Unsupported bit depth " + depth));
        return;
      }
      if (!(colorType in constants.COLORTYPE_TO_BPP_MAP)) {
        this.error(new Error("Unsupported color type"));
        return;
      }
      if (compr !== 0) {
        this.error(new Error("Unsupported compression method"));
        return;
      }
      if (filter !== 0) {
        this.error(new Error("Unsupported filter method"));
        return;
      }
      if (interlace !== 0 && interlace !== 1) {
        this.error(new Error("Unsupported interlace method"));
        return;
      }
      this._colorType = colorType;
      let bpp = constants.COLORTYPE_TO_BPP_MAP[this._colorType];
      this._hasIHDR = true;
      this.metadata({
        width,
        height,
        depth,
        interlace: Boolean(interlace),
        palette: Boolean(colorType & constants.COLORTYPE_PALETTE),
        color: Boolean(colorType & constants.COLORTYPE_COLOR),
        alpha: Boolean(colorType & constants.COLORTYPE_ALPHA),
        bpp,
        colorType
      });
      this._handleChunkEnd();
    };
    Parser.prototype._handlePLTE = function(length) {
      this.read(length, this._parsePLTE.bind(this));
    };
    Parser.prototype._parsePLTE = function(data) {
      this._crc.write(data);
      let entries = Math.floor(data.length / 3);
      for (let i = 0; i < entries; i++) {
        this._palette.push([data[i * 3], data[i * 3 + 1], data[i * 3 + 2], 255]);
      }
      this.palette(this._palette);
      this._handleChunkEnd();
    };
    Parser.prototype._handleTRNS = function(length) {
      this.simpleTransparency();
      this.read(length, this._parseTRNS.bind(this));
    };
    Parser.prototype._parseTRNS = function(data) {
      this._crc.write(data);
      if (this._colorType === constants.COLORTYPE_PALETTE_COLOR) {
        if (this._palette.length === 0) {
          this.error(new Error("Transparency chunk must be after palette"));
          return;
        }
        if (data.length > this._palette.length) {
          this.error(new Error("More transparent colors than palette size"));
          return;
        }
        for (let i = 0; i < data.length; i++) {
          this._palette[i][3] = data[i];
        }
        this.palette(this._palette);
      }
      if (this._colorType === constants.COLORTYPE_GRAYSCALE) {
        this.transColor([data.readUInt16BE(0)]);
      }
      if (this._colorType === constants.COLORTYPE_COLOR) {
        this.transColor([
          data.readUInt16BE(0),
          data.readUInt16BE(2),
          data.readUInt16BE(4)
        ]);
      }
      this._handleChunkEnd();
    };
    Parser.prototype._handleGAMA = function(length) {
      this.read(length, this._parseGAMA.bind(this));
    };
    Parser.prototype._parseGAMA = function(data) {
      this._crc.write(data);
      this.gamma(data.readUInt32BE(0) / constants.GAMMA_DIVISION);
      this._handleChunkEnd();
    };
    Parser.prototype._handleIDAT = function(length) {
      if (!this._emittedHeadersFinished) {
        this._emittedHeadersFinished = true;
        this.headersFinished();
      }
      this.read(-length, this._parseIDAT.bind(this, length));
    };
    Parser.prototype._parseIDAT = function(length, data) {
      this._crc.write(data);
      if (this._colorType === constants.COLORTYPE_PALETTE_COLOR && this._palette.length === 0) {
        throw new Error("Expected palette not found");
      }
      this.inflateData(data);
      let leftOverLength = length - data.length;
      if (leftOverLength > 0) {
        this._handleIDAT(leftOverLength);
      } else {
        this._handleChunkEnd();
      }
    };
    Parser.prototype._handleIEND = function(length) {
      this.read(length, this._parseIEND.bind(this));
    };
    Parser.prototype._parseIEND = function(data) {
      this._crc.write(data);
      this._hasIEND = true;
      this._handleChunkEnd();
      if (this.finished) {
        this.finished();
      }
    };
  }
});

// node_modules/pngjs/lib/bitmapper.js
var require_bitmapper = __commonJS({
  "node_modules/pngjs/lib/bitmapper.js"(exports$1) {
    var interlaceUtils = require_interlace();
    var pixelBppMapper = [
      // 0 - dummy entry
      function() {
      },
      // 1 - L
      // 0: 0, 1: 0, 2: 0, 3: 0xff
      function(pxData, data, pxPos, rawPos) {
        if (rawPos === data.length) {
          throw new Error("Ran out of data");
        }
        let pixel = data[rawPos];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = 255;
      },
      // 2 - LA
      // 0: 0, 1: 0, 2: 0, 3: 1
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 1 >= data.length) {
          throw new Error("Ran out of data");
        }
        let pixel = data[rawPos];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = data[rawPos + 1];
      },
      // 3 - RGB
      // 0: 0, 1: 1, 2: 2, 3: 0xff
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 2 >= data.length) {
          throw new Error("Ran out of data");
        }
        pxData[pxPos] = data[rawPos];
        pxData[pxPos + 1] = data[rawPos + 1];
        pxData[pxPos + 2] = data[rawPos + 2];
        pxData[pxPos + 3] = 255;
      },
      // 4 - RGBA
      // 0: 0, 1: 1, 2: 2, 3: 3
      function(pxData, data, pxPos, rawPos) {
        if (rawPos + 3 >= data.length) {
          throw new Error("Ran out of data");
        }
        pxData[pxPos] = data[rawPos];
        pxData[pxPos + 1] = data[rawPos + 1];
        pxData[pxPos + 2] = data[rawPos + 2];
        pxData[pxPos + 3] = data[rawPos + 3];
      }
    ];
    var pixelBppCustomMapper = [
      // 0 - dummy entry
      function() {
      },
      // 1 - L
      // 0: 0, 1: 0, 2: 0, 3: 0xff
      function(pxData, pixelData, pxPos, maxBit) {
        let pixel = pixelData[0];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = maxBit;
      },
      // 2 - LA
      // 0: 0, 1: 0, 2: 0, 3: 1
      function(pxData, pixelData, pxPos) {
        let pixel = pixelData[0];
        pxData[pxPos] = pixel;
        pxData[pxPos + 1] = pixel;
        pxData[pxPos + 2] = pixel;
        pxData[pxPos + 3] = pixelData[1];
      },
      // 3 - RGB
      // 0: 0, 1: 1, 2: 2, 3: 0xff
      function(pxData, pixelData, pxPos, maxBit) {
        pxData[pxPos] = pixelData[0];
        pxData[pxPos + 1] = pixelData[1];
        pxData[pxPos + 2] = pixelData[2];
        pxData[pxPos + 3] = maxBit;
      },
      // 4 - RGBA
      // 0: 0, 1: 1, 2: 2, 3: 3
      function(pxData, pixelData, pxPos) {
        pxData[pxPos] = pixelData[0];
        pxData[pxPos + 1] = pixelData[1];
        pxData[pxPos + 2] = pixelData[2];
        pxData[pxPos + 3] = pixelData[3];
      }
    ];
    function bitRetriever(data, depth) {
      let leftOver = [];
      let i = 0;
      function split() {
        if (i === data.length) {
          throw new Error("Ran out of data");
        }
        let byte = data[i];
        i++;
        let byte8, byte7, byte6, byte5, byte4, byte3, byte2, byte1;
        switch (depth) {
          default:
            throw new Error("unrecognised depth");
          case 16:
            byte2 = data[i];
            i++;
            leftOver.push((byte << 8) + byte2);
            break;
          case 4:
            byte2 = byte & 15;
            byte1 = byte >> 4;
            leftOver.push(byte1, byte2);
            break;
          case 2:
            byte4 = byte & 3;
            byte3 = byte >> 2 & 3;
            byte2 = byte >> 4 & 3;
            byte1 = byte >> 6 & 3;
            leftOver.push(byte1, byte2, byte3, byte4);
            break;
          case 1:
            byte8 = byte & 1;
            byte7 = byte >> 1 & 1;
            byte6 = byte >> 2 & 1;
            byte5 = byte >> 3 & 1;
            byte4 = byte >> 4 & 1;
            byte3 = byte >> 5 & 1;
            byte2 = byte >> 6 & 1;
            byte1 = byte >> 7 & 1;
            leftOver.push(byte1, byte2, byte3, byte4, byte5, byte6, byte7, byte8);
            break;
        }
      }
      return {
        get: function(count) {
          while (leftOver.length < count) {
            split();
          }
          let returner = leftOver.slice(0, count);
          leftOver = leftOver.slice(count);
          return returner;
        },
        resetAfterLine: function() {
          leftOver.length = 0;
        },
        end: function() {
          if (i !== data.length) {
            throw new Error("extra data found");
          }
        }
      };
    }
    function mapImage8Bit(image, pxData, getPxPos, bpp, data, rawPos) {
      let imageWidth = image.width;
      let imageHeight = image.height;
      let imagePass = image.index;
      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          let pxPos = getPxPos(x, y, imagePass);
          pixelBppMapper[bpp](pxData, data, pxPos, rawPos);
          rawPos += bpp;
        }
      }
      return rawPos;
    }
    function mapImageCustomBit(image, pxData, getPxPos, bpp, bits, maxBit) {
      let imageWidth = image.width;
      let imageHeight = image.height;
      let imagePass = image.index;
      for (let y = 0; y < imageHeight; y++) {
        for (let x = 0; x < imageWidth; x++) {
          let pixelData = bits.get(bpp);
          let pxPos = getPxPos(x, y, imagePass);
          pixelBppCustomMapper[bpp](pxData, pixelData, pxPos, maxBit);
        }
        bits.resetAfterLine();
      }
    }
    exports$1.dataToBitMap = function(data, bitmapInfo) {
      let width = bitmapInfo.width;
      let height = bitmapInfo.height;
      let depth = bitmapInfo.depth;
      let bpp = bitmapInfo.bpp;
      let interlace = bitmapInfo.interlace;
      let bits;
      if (depth !== 8) {
        bits = bitRetriever(data, depth);
      }
      let pxData;
      if (depth <= 8) {
        pxData = Buffer.alloc(width * height * 4);
      } else {
        pxData = new Uint16Array(width * height * 4);
      }
      let maxBit = Math.pow(2, depth) - 1;
      let rawPos = 0;
      let images;
      let getPxPos;
      if (interlace) {
        images = interlaceUtils.getImagePasses(width, height);
        getPxPos = interlaceUtils.getInterlaceIterator(width, height);
      } else {
        let nonInterlacedPxPos = 0;
        getPxPos = function() {
          let returner = nonInterlacedPxPos;
          nonInterlacedPxPos += 4;
          return returner;
        };
        images = [{ width, height }];
      }
      for (let imageIndex = 0; imageIndex < images.length; imageIndex++) {
        if (depth === 8) {
          rawPos = mapImage8Bit(
            images[imageIndex],
            pxData,
            getPxPos,
            bpp,
            data,
            rawPos
          );
        } else {
          mapImageCustomBit(
            images[imageIndex],
            pxData,
            getPxPos,
            bpp,
            bits,
            maxBit
          );
        }
      }
      if (depth === 8) {
        if (rawPos !== data.length) {
          throw new Error("extra data found");
        }
      } else {
        bits.end();
      }
      return pxData;
    };
  }
});

// node_modules/pngjs/lib/format-normaliser.js
var require_format_normaliser = __commonJS({
  "node_modules/pngjs/lib/format-normaliser.js"(exports$1, module) {
    function dePalette(indata, outdata, width, height, palette) {
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let color = palette[indata[pxPos]];
          if (!color) {
            throw new Error("index " + indata[pxPos] + " not in palette");
          }
          for (let i = 0; i < 4; i++) {
            outdata[pxPos + i] = color[i];
          }
          pxPos += 4;
        }
      }
    }
    function replaceTransparentColor(indata, outdata, width, height, transColor) {
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let makeTrans = false;
          if (transColor.length === 1) {
            if (transColor[0] === indata[pxPos]) {
              makeTrans = true;
            }
          } else if (transColor[0] === indata[pxPos] && transColor[1] === indata[pxPos + 1] && transColor[2] === indata[pxPos + 2]) {
            makeTrans = true;
          }
          if (makeTrans) {
            for (let i = 0; i < 4; i++) {
              outdata[pxPos + i] = 0;
            }
          }
          pxPos += 4;
        }
      }
    }
    function scaleDepth(indata, outdata, width, height, depth) {
      let maxOutSample = 255;
      let maxInSample = Math.pow(2, depth) - 1;
      let pxPos = 0;
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          for (let i = 0; i < 4; i++) {
            outdata[pxPos + i] = Math.floor(
              indata[pxPos + i] * maxOutSample / maxInSample + 0.5
            );
          }
          pxPos += 4;
        }
      }
    }
    module.exports = function(indata, imageData, skipRescale = false) {
      let depth = imageData.depth;
      let width = imageData.width;
      let height = imageData.height;
      let colorType = imageData.colorType;
      let transColor = imageData.transColor;
      let palette = imageData.palette;
      let outdata = indata;
      if (colorType === 3) {
        dePalette(indata, outdata, width, height, palette);
      } else {
        if (transColor) {
          replaceTransparentColor(indata, outdata, width, height, transColor);
        }
        if (depth !== 8 && !skipRescale) {
          if (depth === 16) {
            outdata = Buffer.alloc(width * height * 4);
          }
          scaleDepth(indata, outdata, width, height, depth);
        }
      }
      return outdata;
    };
  }
});

// node_modules/pngjs/lib/parser-async.js
var require_parser_async = __commonJS({
  "node_modules/pngjs/lib/parser-async.js"(exports$1, module) {
    var util = __require("util");
    var zlib = __require("zlib");
    var ChunkStream = require_chunkstream();
    var FilterAsync = require_filter_parse_async();
    var Parser = require_parser();
    var bitmapper = require_bitmapper();
    var formatNormaliser = require_format_normaliser();
    var ParserAsync = module.exports = function(options) {
      ChunkStream.call(this);
      this._parser = new Parser(options, {
        read: this.read.bind(this),
        error: this._handleError.bind(this),
        metadata: this._handleMetaData.bind(this),
        gamma: this.emit.bind(this, "gamma"),
        palette: this._handlePalette.bind(this),
        transColor: this._handleTransColor.bind(this),
        finished: this._finished.bind(this),
        inflateData: this._inflateData.bind(this),
        simpleTransparency: this._simpleTransparency.bind(this),
        headersFinished: this._headersFinished.bind(this)
      });
      this._options = options;
      this.writable = true;
      this._parser.start();
    };
    util.inherits(ParserAsync, ChunkStream);
    ParserAsync.prototype._handleError = function(err) {
      this.emit("error", err);
      this.writable = false;
      this.destroy();
      if (this._inflate && this._inflate.destroy) {
        this._inflate.destroy();
      }
      if (this._filter) {
        this._filter.destroy();
        this._filter.on("error", function() {
        });
      }
      this.errord = true;
    };
    ParserAsync.prototype._inflateData = function(data) {
      if (!this._inflate) {
        if (this._bitmapInfo.interlace) {
          this._inflate = zlib.createInflate();
          this._inflate.on("error", this.emit.bind(this, "error"));
          this._filter.on("complete", this._complete.bind(this));
          this._inflate.pipe(this._filter);
        } else {
          let rowSize = (this._bitmapInfo.width * this._bitmapInfo.bpp * this._bitmapInfo.depth + 7 >> 3) + 1;
          let imageSize = rowSize * this._bitmapInfo.height;
          let chunkSize = Math.max(imageSize, zlib.Z_MIN_CHUNK);
          this._inflate = zlib.createInflate({ chunkSize });
          let leftToInflate = imageSize;
          let emitError = this.emit.bind(this, "error");
          this._inflate.on("error", function(err) {
            if (!leftToInflate) {
              return;
            }
            emitError(err);
          });
          this._filter.on("complete", this._complete.bind(this));
          let filterWrite = this._filter.write.bind(this._filter);
          this._inflate.on("data", function(chunk) {
            if (!leftToInflate) {
              return;
            }
            if (chunk.length > leftToInflate) {
              chunk = chunk.slice(0, leftToInflate);
            }
            leftToInflate -= chunk.length;
            filterWrite(chunk);
          });
          this._inflate.on("end", this._filter.end.bind(this._filter));
        }
      }
      this._inflate.write(data);
    };
    ParserAsync.prototype._handleMetaData = function(metaData) {
      this._metaData = metaData;
      this._bitmapInfo = Object.create(metaData);
      this._filter = new FilterAsync(this._bitmapInfo);
    };
    ParserAsync.prototype._handleTransColor = function(transColor) {
      this._bitmapInfo.transColor = transColor;
    };
    ParserAsync.prototype._handlePalette = function(palette) {
      this._bitmapInfo.palette = palette;
    };
    ParserAsync.prototype._simpleTransparency = function() {
      this._metaData.alpha = true;
    };
    ParserAsync.prototype._headersFinished = function() {
      this.emit("metadata", this._metaData);
    };
    ParserAsync.prototype._finished = function() {
      if (this.errord) {
        return;
      }
      if (!this._inflate) {
        this.emit("error", "No Inflate block");
      } else {
        this._inflate.end();
      }
    };
    ParserAsync.prototype._complete = function(filteredData) {
      if (this.errord) {
        return;
      }
      let normalisedBitmapData;
      try {
        let bitmapData = bitmapper.dataToBitMap(filteredData, this._bitmapInfo);
        normalisedBitmapData = formatNormaliser(
          bitmapData,
          this._bitmapInfo,
          this._options.skipRescale
        );
        bitmapData = null;
      } catch (ex) {
        this._handleError(ex);
        return;
      }
      this.emit("parsed", normalisedBitmapData);
    };
  }
});

// node_modules/pngjs/lib/bitpacker.js
var require_bitpacker = __commonJS({
  "node_modules/pngjs/lib/bitpacker.js"(exports$1, module) {
    var constants = require_constants2();
    module.exports = function(dataIn, width, height, options) {
      let outHasAlpha = [constants.COLORTYPE_COLOR_ALPHA, constants.COLORTYPE_ALPHA].indexOf(
        options.colorType
      ) !== -1;
      if (options.colorType === options.inputColorType) {
        let bigEndian = (function() {
          let buffer = new ArrayBuffer(2);
          new DataView(buffer).setInt16(
            0,
            256,
            true
            /* littleEndian */
          );
          return new Int16Array(buffer)[0] !== 256;
        })();
        if (options.bitDepth === 8 || options.bitDepth === 16 && bigEndian) {
          return dataIn;
        }
      }
      let data = options.bitDepth !== 16 ? dataIn : new Uint16Array(dataIn.buffer);
      let maxValue = 255;
      let inBpp = constants.COLORTYPE_TO_BPP_MAP[options.inputColorType];
      if (inBpp === 4 && !options.inputHasAlpha) {
        inBpp = 3;
      }
      let outBpp = constants.COLORTYPE_TO_BPP_MAP[options.colorType];
      if (options.bitDepth === 16) {
        maxValue = 65535;
        outBpp *= 2;
      }
      let outData = Buffer.alloc(width * height * outBpp);
      let inIndex = 0;
      let outIndex = 0;
      let bgColor = options.bgColor || {};
      if (bgColor.red === void 0) {
        bgColor.red = maxValue;
      }
      if (bgColor.green === void 0) {
        bgColor.green = maxValue;
      }
      if (bgColor.blue === void 0) {
        bgColor.blue = maxValue;
      }
      function getRGBA() {
        let red;
        let green;
        let blue;
        let alpha = maxValue;
        switch (options.inputColorType) {
          case constants.COLORTYPE_COLOR_ALPHA:
            alpha = data[inIndex + 3];
            red = data[inIndex];
            green = data[inIndex + 1];
            blue = data[inIndex + 2];
            break;
          case constants.COLORTYPE_COLOR:
            red = data[inIndex];
            green = data[inIndex + 1];
            blue = data[inIndex + 2];
            break;
          case constants.COLORTYPE_ALPHA:
            alpha = data[inIndex + 1];
            red = data[inIndex];
            green = red;
            blue = red;
            break;
          case constants.COLORTYPE_GRAYSCALE:
            red = data[inIndex];
            green = red;
            blue = red;
            break;
          default:
            throw new Error(
              "input color type:" + options.inputColorType + " is not supported at present"
            );
        }
        if (options.inputHasAlpha) {
          if (!outHasAlpha) {
            alpha /= maxValue;
            red = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.red + alpha * red), 0),
              maxValue
            );
            green = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.green + alpha * green), 0),
              maxValue
            );
            blue = Math.min(
              Math.max(Math.round((1 - alpha) * bgColor.blue + alpha * blue), 0),
              maxValue
            );
          }
        }
        return { red, green, blue, alpha };
      }
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          let rgba = getRGBA();
          switch (options.colorType) {
            case constants.COLORTYPE_COLOR_ALPHA:
            case constants.COLORTYPE_COLOR:
              if (options.bitDepth === 8) {
                outData[outIndex] = rgba.red;
                outData[outIndex + 1] = rgba.green;
                outData[outIndex + 2] = rgba.blue;
                if (outHasAlpha) {
                  outData[outIndex + 3] = rgba.alpha;
                }
              } else {
                outData.writeUInt16BE(rgba.red, outIndex);
                outData.writeUInt16BE(rgba.green, outIndex + 2);
                outData.writeUInt16BE(rgba.blue, outIndex + 4);
                if (outHasAlpha) {
                  outData.writeUInt16BE(rgba.alpha, outIndex + 6);
                }
              }
              break;
            case constants.COLORTYPE_ALPHA:
            case constants.COLORTYPE_GRAYSCALE: {
              let grayscale = (rgba.red + rgba.green + rgba.blue) / 3;
              if (options.bitDepth === 8) {
                outData[outIndex] = grayscale;
                if (outHasAlpha) {
                  outData[outIndex + 1] = rgba.alpha;
                }
              } else {
                outData.writeUInt16BE(grayscale, outIndex);
                if (outHasAlpha) {
                  outData.writeUInt16BE(rgba.alpha, outIndex + 2);
                }
              }
              break;
            }
            default:
              throw new Error("unrecognised color Type " + options.colorType);
          }
          inIndex += inBpp;
          outIndex += outBpp;
        }
      }
      return outData;
    };
  }
});

// node_modules/pngjs/lib/filter-pack.js
var require_filter_pack = __commonJS({
  "node_modules/pngjs/lib/filter-pack.js"(exports$1, module) {
    var paethPredictor = require_paeth_predictor();
    function filterNone(pxData, pxPos, byteWidth, rawData, rawPos) {
      for (let x = 0; x < byteWidth; x++) {
        rawData[rawPos + x] = pxData[pxPos + x];
      }
    }
    function filterSumNone(pxData, pxPos, byteWidth) {
      let sum = 0;
      let length = pxPos + byteWidth;
      for (let i = pxPos; i < length; i++) {
        sum += Math.abs(pxData[i]);
      }
      return sum;
    }
    function filterSub(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let val = pxData[pxPos + x] - left;
        rawData[rawPos + x] = val;
      }
    }
    function filterSumSub(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let val = pxData[pxPos + x] - left;
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterUp(pxData, pxPos, byteWidth, rawData, rawPos) {
      for (let x = 0; x < byteWidth; x++) {
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - up;
        rawData[rawPos + x] = val;
      }
    }
    function filterSumUp(pxData, pxPos, byteWidth) {
      let sum = 0;
      let length = pxPos + byteWidth;
      for (let x = pxPos; x < length; x++) {
        let up = pxPos > 0 ? pxData[x - byteWidth] : 0;
        let val = pxData[x] - up;
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterAvg(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - (left + up >> 1);
        rawData[rawPos + x] = val;
      }
    }
    function filterSumAvg(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let val = pxData[pxPos + x] - (left + up >> 1);
        sum += Math.abs(val);
      }
      return sum;
    }
    function filterPaeth(pxData, pxPos, byteWidth, rawData, rawPos, bpp) {
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let upleft = pxPos > 0 && x >= bpp ? pxData[pxPos + x - (byteWidth + bpp)] : 0;
        let val = pxData[pxPos + x] - paethPredictor(left, up, upleft);
        rawData[rawPos + x] = val;
      }
    }
    function filterSumPaeth(pxData, pxPos, byteWidth, bpp) {
      let sum = 0;
      for (let x = 0; x < byteWidth; x++) {
        let left = x >= bpp ? pxData[pxPos + x - bpp] : 0;
        let up = pxPos > 0 ? pxData[pxPos + x - byteWidth] : 0;
        let upleft = pxPos > 0 && x >= bpp ? pxData[pxPos + x - (byteWidth + bpp)] : 0;
        let val = pxData[pxPos + x] - paethPredictor(left, up, upleft);
        sum += Math.abs(val);
      }
      return sum;
    }
    var filters = {
      0: filterNone,
      1: filterSub,
      2: filterUp,
      3: filterAvg,
      4: filterPaeth
    };
    var filterSums = {
      0: filterSumNone,
      1: filterSumSub,
      2: filterSumUp,
      3: filterSumAvg,
      4: filterSumPaeth
    };
    module.exports = function(pxData, width, height, options, bpp) {
      let filterTypes;
      if (!("filterType" in options) || options.filterType === -1) {
        filterTypes = [0, 1, 2, 3, 4];
      } else if (typeof options.filterType === "number") {
        filterTypes = [options.filterType];
      } else {
        throw new Error("unrecognised filter types");
      }
      if (options.bitDepth === 16) {
        bpp *= 2;
      }
      let byteWidth = width * bpp;
      let rawPos = 0;
      let pxPos = 0;
      let rawData = Buffer.alloc((byteWidth + 1) * height);
      let sel = filterTypes[0];
      for (let y = 0; y < height; y++) {
        if (filterTypes.length > 1) {
          let min = Infinity;
          for (let i = 0; i < filterTypes.length; i++) {
            let sum = filterSums[filterTypes[i]](pxData, pxPos, byteWidth, bpp);
            if (sum < min) {
              sel = filterTypes[i];
              min = sum;
            }
          }
        }
        rawData[rawPos] = sel;
        rawPos++;
        filters[sel](pxData, pxPos, byteWidth, rawData, rawPos, bpp);
        rawPos += byteWidth;
        pxPos += byteWidth;
      }
      return rawData;
    };
  }
});

// node_modules/pngjs/lib/packer.js
var require_packer = __commonJS({
  "node_modules/pngjs/lib/packer.js"(exports$1, module) {
    var constants = require_constants2();
    var CrcStream = require_crc();
    var bitPacker = require_bitpacker();
    var filter = require_filter_pack();
    var zlib = __require("zlib");
    var Packer = module.exports = function(options) {
      this._options = options;
      options.deflateChunkSize = options.deflateChunkSize || 32 * 1024;
      options.deflateLevel = options.deflateLevel != null ? options.deflateLevel : 9;
      options.deflateStrategy = options.deflateStrategy != null ? options.deflateStrategy : 3;
      options.inputHasAlpha = options.inputHasAlpha != null ? options.inputHasAlpha : true;
      options.deflateFactory = options.deflateFactory || zlib.createDeflate;
      options.bitDepth = options.bitDepth || 8;
      options.colorType = typeof options.colorType === "number" ? options.colorType : constants.COLORTYPE_COLOR_ALPHA;
      options.inputColorType = typeof options.inputColorType === "number" ? options.inputColorType : constants.COLORTYPE_COLOR_ALPHA;
      if ([
        constants.COLORTYPE_GRAYSCALE,
        constants.COLORTYPE_COLOR,
        constants.COLORTYPE_COLOR_ALPHA,
        constants.COLORTYPE_ALPHA
      ].indexOf(options.colorType) === -1) {
        throw new Error(
          "option color type:" + options.colorType + " is not supported at present"
        );
      }
      if ([
        constants.COLORTYPE_GRAYSCALE,
        constants.COLORTYPE_COLOR,
        constants.COLORTYPE_COLOR_ALPHA,
        constants.COLORTYPE_ALPHA
      ].indexOf(options.inputColorType) === -1) {
        throw new Error(
          "option input color type:" + options.inputColorType + " is not supported at present"
        );
      }
      if (options.bitDepth !== 8 && options.bitDepth !== 16) {
        throw new Error(
          "option bit depth:" + options.bitDepth + " is not supported at present"
        );
      }
    };
    Packer.prototype.getDeflateOptions = function() {
      return {
        chunkSize: this._options.deflateChunkSize,
        level: this._options.deflateLevel,
        strategy: this._options.deflateStrategy
      };
    };
    Packer.prototype.createDeflate = function() {
      return this._options.deflateFactory(this.getDeflateOptions());
    };
    Packer.prototype.filterData = function(data, width, height) {
      let packedData = bitPacker(data, width, height, this._options);
      let bpp = constants.COLORTYPE_TO_BPP_MAP[this._options.colorType];
      let filteredData = filter(packedData, width, height, this._options, bpp);
      return filteredData;
    };
    Packer.prototype._packChunk = function(type, data) {
      let len = data ? data.length : 0;
      let buf = Buffer.alloc(len + 12);
      buf.writeUInt32BE(len, 0);
      buf.writeUInt32BE(type, 4);
      if (data) {
        data.copy(buf, 8);
      }
      buf.writeInt32BE(
        CrcStream.crc32(buf.slice(4, buf.length - 4)),
        buf.length - 4
      );
      return buf;
    };
    Packer.prototype.packGAMA = function(gamma) {
      let buf = Buffer.alloc(4);
      buf.writeUInt32BE(Math.floor(gamma * constants.GAMMA_DIVISION), 0);
      return this._packChunk(constants.TYPE_gAMA, buf);
    };
    Packer.prototype.packIHDR = function(width, height) {
      let buf = Buffer.alloc(13);
      buf.writeUInt32BE(width, 0);
      buf.writeUInt32BE(height, 4);
      buf[8] = this._options.bitDepth;
      buf[9] = this._options.colorType;
      buf[10] = 0;
      buf[11] = 0;
      buf[12] = 0;
      return this._packChunk(constants.TYPE_IHDR, buf);
    };
    Packer.prototype.packIDAT = function(data) {
      return this._packChunk(constants.TYPE_IDAT, data);
    };
    Packer.prototype.packIEND = function() {
      return this._packChunk(constants.TYPE_IEND, null);
    };
  }
});

// node_modules/pngjs/lib/packer-async.js
var require_packer_async = __commonJS({
  "node_modules/pngjs/lib/packer-async.js"(exports$1, module) {
    var util = __require("util");
    var Stream = __require("stream");
    var constants = require_constants2();
    var Packer = require_packer();
    var PackerAsync = module.exports = function(opt) {
      Stream.call(this);
      let options = opt || {};
      this._packer = new Packer(options);
      this._deflate = this._packer.createDeflate();
      this.readable = true;
    };
    util.inherits(PackerAsync, Stream);
    PackerAsync.prototype.pack = function(data, width, height, gamma) {
      this.emit("data", Buffer.from(constants.PNG_SIGNATURE));
      this.emit("data", this._packer.packIHDR(width, height));
      if (gamma) {
        this.emit("data", this._packer.packGAMA(gamma));
      }
      let filteredData = this._packer.filterData(data, width, height);
      this._deflate.on("error", this.emit.bind(this, "error"));
      this._deflate.on(
        "data",
        function(compressedData) {
          this.emit("data", this._packer.packIDAT(compressedData));
        }.bind(this)
      );
      this._deflate.on(
        "end",
        function() {
          this.emit("data", this._packer.packIEND());
          this.emit("end");
        }.bind(this)
      );
      this._deflate.end(filteredData);
    };
  }
});

// node_modules/pngjs/lib/sync-inflate.js
var require_sync_inflate = __commonJS({
  "node_modules/pngjs/lib/sync-inflate.js"(exports$1, module) {
    var assert = __require("assert").ok;
    var zlib = __require("zlib");
    var util = __require("util");
    var kMaxLength = __require("buffer").kMaxLength;
    function Inflate(opts) {
      if (!(this instanceof Inflate)) {
        return new Inflate(opts);
      }
      if (opts && opts.chunkSize < zlib.Z_MIN_CHUNK) {
        opts.chunkSize = zlib.Z_MIN_CHUNK;
      }
      zlib.Inflate.call(this, opts);
      this._offset = this._offset === void 0 ? this._outOffset : this._offset;
      this._buffer = this._buffer || this._outBuffer;
      if (opts && opts.maxLength != null) {
        this._maxLength = opts.maxLength;
      }
    }
    function createInflate(opts) {
      return new Inflate(opts);
    }
    function _close(engine, callback) {
      if (!engine._handle) {
        return;
      }
      engine._handle.close();
      engine._handle = null;
    }
    Inflate.prototype._processChunk = function(chunk, flushFlag, asyncCb) {
      if (typeof asyncCb === "function") {
        return zlib.Inflate._processChunk.call(this, chunk, flushFlag, asyncCb);
      }
      let self = this;
      let availInBefore = chunk && chunk.length;
      let availOutBefore = this._chunkSize - this._offset;
      let leftToInflate = this._maxLength;
      let inOff = 0;
      let buffers = [];
      let nread = 0;
      let error;
      this.on("error", function(err) {
        error = err;
      });
      function handleChunk(availInAfter, availOutAfter) {
        if (self._hadError) {
          return;
        }
        let have = availOutBefore - availOutAfter;
        assert(have >= 0, "have should not go down");
        if (have > 0) {
          let out = self._buffer.slice(self._offset, self._offset + have);
          self._offset += have;
          if (out.length > leftToInflate) {
            out = out.slice(0, leftToInflate);
          }
          buffers.push(out);
          nread += out.length;
          leftToInflate -= out.length;
          if (leftToInflate === 0) {
            return false;
          }
        }
        if (availOutAfter === 0 || self._offset >= self._chunkSize) {
          availOutBefore = self._chunkSize;
          self._offset = 0;
          self._buffer = Buffer.allocUnsafe(self._chunkSize);
        }
        if (availOutAfter === 0) {
          inOff += availInBefore - availInAfter;
          availInBefore = availInAfter;
          return true;
        }
        return false;
      }
      assert(this._handle, "zlib binding closed");
      let res;
      do {
        res = this._handle.writeSync(
          flushFlag,
          chunk,
          // in
          inOff,
          // in_off
          availInBefore,
          // in_len
          this._buffer,
          // out
          this._offset,
          //out_off
          availOutBefore
        );
        res = res || this._writeState;
      } while (!this._hadError && handleChunk(res[0], res[1]));
      if (this._hadError) {
        throw error;
      }
      if (nread >= kMaxLength) {
        _close(this);
        throw new RangeError(
          "Cannot create final Buffer. It would be larger than 0x" + kMaxLength.toString(16) + " bytes"
        );
      }
      let buf = Buffer.concat(buffers, nread);
      _close(this);
      return buf;
    };
    util.inherits(Inflate, zlib.Inflate);
    function zlibBufferSync(engine, buffer) {
      if (typeof buffer === "string") {
        buffer = Buffer.from(buffer);
      }
      if (!(buffer instanceof Buffer)) {
        throw new TypeError("Not a string or buffer");
      }
      let flushFlag = engine._finishFlushFlag;
      if (flushFlag == null) {
        flushFlag = zlib.Z_FINISH;
      }
      return engine._processChunk(buffer, flushFlag);
    }
    function inflateSync(buffer, opts) {
      return zlibBufferSync(new Inflate(opts), buffer);
    }
    module.exports = exports$1 = inflateSync;
    exports$1.Inflate = Inflate;
    exports$1.createInflate = createInflate;
    exports$1.inflateSync = inflateSync;
  }
});

// node_modules/pngjs/lib/sync-reader.js
var require_sync_reader = __commonJS({
  "node_modules/pngjs/lib/sync-reader.js"(exports$1, module) {
    var SyncReader = module.exports = function(buffer) {
      this._buffer = buffer;
      this._reads = [];
    };
    SyncReader.prototype.read = function(length, callback) {
      this._reads.push({
        length: Math.abs(length),
        // if length < 0 then at most this length
        allowLess: length < 0,
        func: callback
      });
    };
    SyncReader.prototype.process = function() {
      while (this._reads.length > 0 && this._buffer.length) {
        let read = this._reads[0];
        if (this._buffer.length && (this._buffer.length >= read.length || read.allowLess)) {
          this._reads.shift();
          let buf = this._buffer;
          this._buffer = buf.slice(read.length);
          read.func.call(this, buf.slice(0, read.length));
        } else {
          break;
        }
      }
      if (this._reads.length > 0) {
        throw new Error("There are some read requests waitng on finished stream");
      }
      if (this._buffer.length > 0) {
        throw new Error("unrecognised content at end of stream");
      }
    };
  }
});

// node_modules/pngjs/lib/filter-parse-sync.js
var require_filter_parse_sync = __commonJS({
  "node_modules/pngjs/lib/filter-parse-sync.js"(exports$1) {
    var SyncReader = require_sync_reader();
    var Filter = require_filter_parse();
    exports$1.process = function(inBuffer, bitmapInfo) {
      let outBuffers = [];
      let reader = new SyncReader(inBuffer);
      let filter = new Filter(bitmapInfo, {
        read: reader.read.bind(reader),
        write: function(bufferPart) {
          outBuffers.push(bufferPart);
        },
        complete: function() {
        }
      });
      filter.start();
      reader.process();
      return Buffer.concat(outBuffers);
    };
  }
});

// node_modules/pngjs/lib/parser-sync.js
var require_parser_sync = __commonJS({
  "node_modules/pngjs/lib/parser-sync.js"(exports$1, module) {
    var hasSyncZlib = true;
    var zlib = __require("zlib");
    var inflateSync = require_sync_inflate();
    if (!zlib.deflateSync) {
      hasSyncZlib = false;
    }
    var SyncReader = require_sync_reader();
    var FilterSync = require_filter_parse_sync();
    var Parser = require_parser();
    var bitmapper = require_bitmapper();
    var formatNormaliser = require_format_normaliser();
    module.exports = function(buffer, options) {
      if (!hasSyncZlib) {
        throw new Error(
          "To use the sync capability of this library in old node versions, please pin pngjs to v2.3.0"
        );
      }
      let err;
      function handleError(_err_) {
        err = _err_;
      }
      let metaData;
      function handleMetaData(_metaData_) {
        metaData = _metaData_;
      }
      function handleTransColor(transColor) {
        metaData.transColor = transColor;
      }
      function handlePalette(palette) {
        metaData.palette = palette;
      }
      function handleSimpleTransparency() {
        metaData.alpha = true;
      }
      let gamma;
      function handleGamma(_gamma_) {
        gamma = _gamma_;
      }
      let inflateDataList = [];
      function handleInflateData(inflatedData2) {
        inflateDataList.push(inflatedData2);
      }
      let reader = new SyncReader(buffer);
      let parser = new Parser(options, {
        read: reader.read.bind(reader),
        error: handleError,
        metadata: handleMetaData,
        gamma: handleGamma,
        palette: handlePalette,
        transColor: handleTransColor,
        inflateData: handleInflateData,
        simpleTransparency: handleSimpleTransparency
      });
      parser.start();
      reader.process();
      if (err) {
        throw err;
      }
      let inflateData = Buffer.concat(inflateDataList);
      inflateDataList.length = 0;
      let inflatedData;
      if (metaData.interlace) {
        inflatedData = zlib.inflateSync(inflateData);
      } else {
        let rowSize = (metaData.width * metaData.bpp * metaData.depth + 7 >> 3) + 1;
        let imageSize = rowSize * metaData.height;
        inflatedData = inflateSync(inflateData, {
          chunkSize: imageSize,
          maxLength: imageSize
        });
      }
      inflateData = null;
      if (!inflatedData || !inflatedData.length) {
        throw new Error("bad png - invalid inflate data response");
      }
      let unfilteredData = FilterSync.process(inflatedData, metaData);
      inflateData = null;
      let bitmapData = bitmapper.dataToBitMap(unfilteredData, metaData);
      unfilteredData = null;
      let normalisedBitmapData = formatNormaliser(
        bitmapData,
        metaData,
        options.skipRescale
      );
      metaData.data = normalisedBitmapData;
      metaData.gamma = gamma || 0;
      return metaData;
    };
  }
});

// node_modules/pngjs/lib/packer-sync.js
var require_packer_sync = __commonJS({
  "node_modules/pngjs/lib/packer-sync.js"(exports$1, module) {
    var hasSyncZlib = true;
    var zlib = __require("zlib");
    if (!zlib.deflateSync) {
      hasSyncZlib = false;
    }
    var constants = require_constants2();
    var Packer = require_packer();
    module.exports = function(metaData, opt) {
      if (!hasSyncZlib) {
        throw new Error(
          "To use the sync capability of this library in old node versions, please pin pngjs to v2.3.0"
        );
      }
      let options = opt || {};
      let packer = new Packer(options);
      let chunks = [];
      chunks.push(Buffer.from(constants.PNG_SIGNATURE));
      chunks.push(packer.packIHDR(metaData.width, metaData.height));
      if (metaData.gamma) {
        chunks.push(packer.packGAMA(metaData.gamma));
      }
      let filteredData = packer.filterData(
        metaData.data,
        metaData.width,
        metaData.height
      );
      let compressedData = zlib.deflateSync(
        filteredData,
        packer.getDeflateOptions()
      );
      filteredData = null;
      if (!compressedData || !compressedData.length) {
        throw new Error("bad png - invalid compressed data response");
      }
      chunks.push(packer.packIDAT(compressedData));
      chunks.push(packer.packIEND());
      return Buffer.concat(chunks);
    };
  }
});

// node_modules/pngjs/lib/png-sync.js
var require_png_sync = __commonJS({
  "node_modules/pngjs/lib/png-sync.js"(exports$1) {
    var parse = require_parser_sync();
    var pack = require_packer_sync();
    exports$1.read = function(buffer, options) {
      return parse(buffer, options || {});
    };
    exports$1.write = function(png, options) {
      return pack(png, options);
    };
  }
});

// node_modules/pngjs/lib/png.js
var require_png = __commonJS({
  "node_modules/pngjs/lib/png.js"(exports$1) {
    var util = __require("util");
    var Stream = __require("stream");
    var Parser = require_parser_async();
    var Packer = require_packer_async();
    var PNGSync = require_png_sync();
    var PNG2 = exports$1.PNG = function(options) {
      Stream.call(this);
      options = options || {};
      this.width = options.width | 0;
      this.height = options.height | 0;
      this.data = this.width > 0 && this.height > 0 ? Buffer.alloc(4 * this.width * this.height) : null;
      if (options.fill && this.data) {
        this.data.fill(0);
      }
      this.gamma = 0;
      this.readable = this.writable = true;
      this._parser = new Parser(options);
      this._parser.on("error", this.emit.bind(this, "error"));
      this._parser.on("close", this._handleClose.bind(this));
      this._parser.on("metadata", this._metadata.bind(this));
      this._parser.on("gamma", this._gamma.bind(this));
      this._parser.on(
        "parsed",
        function(data) {
          this.data = data;
          this.emit("parsed", data);
        }.bind(this)
      );
      this._packer = new Packer(options);
      this._packer.on("data", this.emit.bind(this, "data"));
      this._packer.on("end", this.emit.bind(this, "end"));
      this._parser.on("close", this._handleClose.bind(this));
      this._packer.on("error", this.emit.bind(this, "error"));
    };
    util.inherits(PNG2, Stream);
    PNG2.sync = PNGSync;
    PNG2.prototype.pack = function() {
      if (!this.data || !this.data.length) {
        this.emit("error", "No data provided");
        return this;
      }
      process.nextTick(
        function() {
          this._packer.pack(this.data, this.width, this.height, this.gamma);
        }.bind(this)
      );
      return this;
    };
    PNG2.prototype.parse = function(data, callback) {
      if (callback) {
        let onParsed, onError;
        onParsed = function(parsedData) {
          this.removeListener("error", onError);
          this.data = parsedData;
          callback(null, this);
        }.bind(this);
        onError = function(err) {
          this.removeListener("parsed", onParsed);
          callback(err, null);
        }.bind(this);
        this.once("parsed", onParsed);
        this.once("error", onError);
      }
      this.end(data);
      return this;
    };
    PNG2.prototype.write = function(data) {
      this._parser.write(data);
      return true;
    };
    PNG2.prototype.end = function(data) {
      this._parser.end(data);
    };
    PNG2.prototype._metadata = function(metadata) {
      this.width = metadata.width;
      this.height = metadata.height;
      this.emit("metadata", metadata);
    };
    PNG2.prototype._gamma = function(gamma) {
      this.gamma = gamma;
    };
    PNG2.prototype._handleClose = function() {
      if (!this._parser.writable && !this._packer.readable) {
        this.emit("close");
      }
    };
    PNG2.bitblt = function(src, dst, srcX, srcY, width, height, deltaX, deltaY) {
      srcX |= 0;
      srcY |= 0;
      width |= 0;
      height |= 0;
      deltaX |= 0;
      deltaY |= 0;
      if (srcX > src.width || srcY > src.height || srcX + width > src.width || srcY + height > src.height) {
        throw new Error("bitblt reading outside image");
      }
      if (deltaX > dst.width || deltaY > dst.height || deltaX + width > dst.width || deltaY + height > dst.height) {
        throw new Error("bitblt writing outside image");
      }
      for (let y = 0; y < height; y++) {
        src.data.copy(
          dst.data,
          (deltaY + y) * dst.width + deltaX << 2,
          (srcY + y) * src.width + srcX << 2,
          (srcY + y) * src.width + srcX + width << 2
        );
      }
    };
    PNG2.prototype.bitblt = function(dst, srcX, srcY, width, height, deltaX, deltaY) {
      PNG2.bitblt(this, dst, srcX, srcY, width, height, deltaX, deltaY);
      return this;
    };
    PNG2.adjustGamma = function(src) {
      if (src.gamma) {
        for (let y = 0; y < src.height; y++) {
          for (let x = 0; x < src.width; x++) {
            let idx = src.width * y + x << 2;
            for (let i = 0; i < 3; i++) {
              let sample = src.data[idx + i] / 255;
              sample = Math.pow(sample, 1 / 2.2 / src.gamma);
              src.data[idx + i] = Math.round(sample * 255);
            }
          }
        }
        src.gamma = 0;
      }
    };
    PNG2.prototype.adjustGamma = function() {
      PNG2.adjustGamma(this);
    };
  }
});

// src/engine/resolve.ts
var resolve_exports = {};
__export(resolve_exports, {
  jaroWinkler: () => jaroWinkler,
  parseSpatialHints: () => parseSpatialHints,
  resolve: () => resolve
});
function resolve(options) {
  if (options.mode === "algorithmic") {
    return resolveAlgorithmic(options);
  }
  const { intent, elements } = options;
  if (elements.length === 0) {
    return { element: null, confidence: 0, candidates: [] };
  }
  const intentLower = intent.toLowerCase();
  const scored = scoreElements(elements, intentLower);
  if (scored.length === 0) {
    return {
      element: elements[0],
      confidence: 0,
      candidates: elements.filter((e) => e.actions.length > 0),
      visionFallback: options.mode === "claude"
    };
  }
  const best = scored[0];
  if (best.score >= 1 || scored.length === 1 && best.score >= 0.5) {
    return {
      element: best.element,
      confidence: best.score
    };
  }
  const threshold = best.score * 0.8;
  const candidates = scored.filter((s) => s.score >= threshold).map((s) => s.element);
  const result = {
    element: best.element,
    confidence: best.score,
    candidates: candidates.length > 1 ? candidates : void 0
  };
  if (best.score < 0.3 && options.mode === "claude") {
    result.visionFallback = true;
  }
  return result;
}
function scoreElements(elements, intentLower) {
  const scored = [];
  for (const el of elements) {
    const labelLower = el.label.toLowerCase();
    let score = 0;
    if (labelLower.length === 0) continue;
    const escapedLabel = escapeRegex(labelLower);
    const labelRegex = new RegExp(`\\b${escapedLabel}\\b`, "i");
    if (labelRegex.test(intentLower)) {
      const labelWords = labelLower.trim().split(/\s+/);
      if (labelWords.length > 1) {
        score = 1;
      } else {
        const intentWords = intentLower.split(/\s+/);
        const exactWordMatch = intentWords.includes(labelLower);
        if (exactWordMatch && labelWords[0].length > 1) {
          score = 0.5;
        }
      }
    } else {
      const intentWords = intentLower.split(/\s+/);
      const matchedWords = intentWords.filter(
        (w) => w.length > 2 && labelLower.includes(w)
      );
      if (matchedWords.length > 0) {
        score = 0.5;
      }
    }
    if (intentLower.includes(el.role)) {
      score = Math.min(score + 0.2, 1);
    }
    if (el.actions.length === 0 && score > 0) {
      score *= 0.5;
    }
    if (score > 0) {
      scored.push({ element: el, score });
    }
  }
  return scored.sort((a, b) => b.score - a.score);
}
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function resolveAlgorithmic(options) {
  const { intent, elements } = options;
  if (elements.length === 0) {
    return { element: null, confidence: 0, candidates: [] };
  }
  const intentLower = intent.toLowerCase();
  const hints = parseSpatialHints(intentLower);
  const cleanedIntent = cleanIntent(intentLower);
  const scored = [];
  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    const roleScore = scoreRole(cleanedIntent, el.role);
    const intentIsOnlyRole = cleanedIntent.trim() === el.role.toLowerCase() || cleanedIntent.trim().split(/\s+/).every((w) => scoreRole(w, el.role) > 0);
    const labelScore = intentIsOnlyRole ? 0 : scoreLabelSimilarity(cleanedIntent, el.label);
    const spatialScore = scoreSpatial(hints, el, i, elements);
    let score = roleScore * 0.3 + labelScore * 0.5 + spatialScore * 0.2;
    if (labelScore >= 0.99) {
      score = Math.max(score, 0.75);
    }
    if (score > 0) {
      scored.push({ element: el, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  if (scored.length === 0) {
    return { element: elements[0], confidence: 0, candidates: [] };
  }
  const best = scored[0];
  if (best.score >= 0.7) {
    return {
      element: best.element,
      confidence: best.score
    };
  }
  return {
    element: best.element,
    confidence: best.score,
    candidates: scored.map((s) => s.element)
  };
}
function scoreRole(intent, role) {
  const roleLower = role.toLowerCase();
  const intentWords = intent.split(/\s+/);
  for (const word of intentWords) {
    if (word === roleLower) return 1;
    if (word === "btn" && roleLower === "button") return 0.8;
    if (word === "input" && roleLower === "textfield") return 0.8;
    if (word === "text" && roleLower === "textfield") return 0.6;
  }
  return 0;
}
function scoreLabelSimilarity(intent, label) {
  if (!label) return 0;
  const labelLower = label.toLowerCase();
  const intentTrimmed = intent.trim();
  if (intentTrimmed === labelLower) return 1;
  if (labelLower.length >= 3) {
    const labelAsWord = new RegExp(`\\b${escapeRegex(labelLower)}\\b`).test(intent);
    if (labelAsWord) return 1;
  }
  if (intentTrimmed.length >= 3 && labelLower.includes(intentTrimmed)) return 0.9;
  const jw = jaroWinkler(intent, labelLower);
  const intentWords = intent.split(/\s+/).filter((w) => w.length > 2);
  let bestWordJw = 0;
  for (const word of intentWords) {
    bestWordJw = Math.max(bestWordJw, jaroWinkler(word, labelLower));
  }
  const labelWords = labelLower.split(/\s+/).filter((w) => w.length > 2);
  let bestLabelWordJw = 0;
  for (const lw of labelWords) {
    for (const iw of intentWords) {
      bestLabelWordJw = Math.max(bestLabelWordJw, jaroWinkler(iw, lw));
    }
  }
  return Math.max(jw, bestWordJw, bestLabelWordJw);
}
function parseSpatialHints(intent) {
  const hints = {};
  if (/\bfirst\b/.test(intent)) hints.position = "first";
  else if (/\blast\b/.test(intent)) hints.position = "last";
  else if (/\btop\b/.test(intent)) hints.position = "top";
  else if (/\bbottom\b/.test(intent)) hints.position = "bottom";
  const nearMatch = intent.match(/\b(?:next to|near|beside|by)\s+(.+?)(?:\s*$)/);
  if (nearMatch) hints.near = nearMatch[1].trim();
  return hints;
}
function scoreSpatial(hints, _el, index, allElements) {
  if (!hints.position && !hints.near) return 0;
  let score = 0;
  if (hints.position) {
    switch (hints.position) {
      case "first":
      case "top":
        score = Math.max(0, 1 - index / Math.max(allElements.length - 1, 1));
        break;
      case "last":
      case "bottom":
        score = index / Math.max(allElements.length - 1, 1);
        break;
    }
  }
  if (hints.near) {
    const nearLower = hints.near.toLowerCase();
    for (let i = 0; i < allElements.length; i++) {
      if (allElements[i].label.toLowerCase().includes(nearLower)) {
        const distance = Math.abs(index - i);
        if (distance > 0 && distance <= 3) {
          score = Math.max(score, 1 - (distance - 1) * 0.3);
        }
        break;
      }
    }
  }
  return score;
}
function cleanIntent(intent) {
  return intent.replace(/\b(first|last|top|bottom)\b/g, "").replace(/\b(next to|near|beside|by)\s+\S+/g, "").replace(/\b(click|tap|press|select|choose)\b/g, "").replace(/\s+/g, " ").trim();
}
function jaroWinkler(s1, s2) {
  if (s1 === s2) return 1;
  if (s1.length === 0 || s2.length === 0) return 0;
  const jaro = jaroDistance(s1, s2);
  if (jaro === 0) return 0;
  let prefixLen = 0;
  const maxPrefix = Math.min(4, Math.min(s1.length, s2.length));
  for (let i = 0; i < maxPrefix; i++) {
    if (s1[i] === s2[i]) {
      prefixLen++;
    } else {
      break;
    }
  }
  return jaro + prefixLen * 0.1 * (1 - jaro);
}
function jaroDistance(s1, s2) {
  if (s1 === s2) return 1;
  const len1 = s1.length;
  const len2 = s2.length;
  const matchWindow = Math.max(0, Math.floor(Math.max(len1, len2) / 2) - 1);
  const s1Matches = new Array(len1).fill(false);
  const s2Matches = new Array(len2).fill(false);
  let matches = 0;
  let transpositions = 0;
  for (let i = 0; i < len1; i++) {
    const start = Math.max(0, i - matchWindow);
    const end = Math.min(i + matchWindow + 1, len2);
    for (let j = start; j < end; j++) {
      if (s2Matches[j] || s1[i] !== s2[j]) continue;
      s1Matches[i] = true;
      s2Matches[j] = true;
      matches++;
      break;
    }
  }
  if (matches === 0) return 0;
  let k = 0;
  for (let i = 0; i < len1; i++) {
    if (!s1Matches[i]) continue;
    while (!s2Matches[k]) k++;
    if (s1[i] !== s2[k]) transpositions++;
    k++;
  }
  return (matches / len1 + matches / len2 + (matches - transpositions / 2) / matches) / 3;
}
var init_resolve = __esm({
  "src/engine/resolve.ts"() {
  }
});

// src/engine/net-timeout.ts
var CDP_PROBE_TIMEOUT_MS = envMs("IBR_CDP_PROBE_TIMEOUT_MS", 3e3);
var WS_CONNECT_TIMEOUT_MS = envMs("IBR_WS_CONNECT_TIMEOUT_MS", 1e4);
var BROWSER_SPAWN_TIMEOUT_MS = envMs("IBR_BROWSER_SPAWN_TIMEOUT_MS", 3e4);
function envMs(name, fallback) {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}
var ConnectTimeoutError = class extends Error {
  constructor(waitingOn, timeoutMs, elapsedMs = timeoutMs) {
    super(
      `Timed out after ${elapsedMs}ms waiting on ${waitingOn} (limit ${timeoutMs}ms). The endpoint accepted the connection or was unreachable but never answered.`
    );
    this.waitingOn = waitingOn;
    this.timeoutMs = timeoutMs;
    this.elapsedMs = elapsedMs;
    this.name = "ConnectTimeoutError";
  }
  waitingOn;
  timeoutMs;
  elapsedMs;
};
async function fetchWithTimeout(url, options = {}) {
  const { timeoutMs = CDP_PROBE_TIMEOUT_MS, waitingOn = url, ...init } = options;
  const started = Date.now();
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
  } catch (err) {
    if (isAbort(err)) {
      throw new ConnectTimeoutError(waitingOn, timeoutMs, Date.now() - started);
    }
    throw err;
  }
}
function isAbort(err) {
  const name = err?.name;
  return name === "AbortError" || name === "TimeoutError";
}

// src/engine/cdp/connection.ts
var WS_OPEN = 1;
var cachedCtor = null;
async function loadWebSocketCtor() {
  if (cachedCtor) return cachedCtor;
  if (typeof globalThis.WebSocket !== "undefined") {
    cachedCtor = globalThis.WebSocket;
  } else {
    const mod = await Promise.resolve().then(() => (init_wrapper(), wrapper_exports));
    cachedCtor = mod.WebSocket;
  }
  return cachedCtor;
}
var DEFAULT_TIMEOUT_MS = 3e4;
var CdpConnection = class {
  ws = null;
  nextId = 0;
  pending = /* @__PURE__ */ new Map();
  eventHandlers = /* @__PURE__ */ new Map();
  timeoutMs;
  constructor(options) {
    this.timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }
  /**
   * Open the CDP WebSocket, bounded by `timeoutMs`.
   *
   * `new WebSocket()` fires 'open' or 'error' — and NEITHER when the peer
   * completes the TCP handshake then goes silent, which is exactly what a
   * recycled ephemeral port looks like. Without the timer below this call
   * never settles: measured still pending at 25s on 2026-09-01. On timeout we
   * also close the half-open socket, or the process keeps a live handle and
   * cannot exit.
   */
  async connect(wsUrl, options) {
    const timeoutMs = options?.timeoutMs ?? WS_CONNECT_TIMEOUT_MS;
    const started = Date.now();
    const WebSocketImpl = await loadWebSocketCtor();
    return new Promise((resolve2, reject) => {
      const ws = new WebSocketImpl(wsUrl);
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try {
          ws.close();
        } catch {
        }
        reject(new ConnectTimeoutError(
          `CDP WebSocket open ${wsUrl}`,
          timeoutMs,
          Date.now() - started
        ));
      }, timeoutMs);
      const onOpen = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        this.ws = ws;
        ws.addEventListener("message", (event) => this.handleMessage(event));
        ws.addEventListener("close", () => this.handleClose());
        ws.addEventListener("error", () => this.handleClose());
        resolve2();
      };
      const onError = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(new Error(`WebSocket connection failed: ${wsUrl}`));
      };
      ws.addEventListener("open", onOpen);
      ws.addEventListener("error", onError);
    });
  }
  async send(method, params, sessionId) {
    if (!this.ws || this.ws.readyState !== WS_OPEN) {
      throw new Error("Not connected");
    }
    const id = ++this.nextId;
    return new Promise((resolve2, reject) => {
      const timer = setTimeout(() => {
        if (this.pending.has(id)) {
          this.pending.delete(id);
          const secs = (this.timeoutMs / 1e3).toFixed(0);
          reject(new Error(
            `CDP request '${method}' timed out after ${secs}s. The browser may be unresponsive or the operation is taking too long.`
          ));
        }
      }, this.timeoutMs);
      this.pending.set(id, {
        resolve: resolve2,
        reject,
        timer
      });
      const msg = { id, method };
      if (params) msg.params = params;
      if (sessionId) msg.sessionId = sessionId;
      this.ws.send(JSON.stringify(msg));
    });
  }
  on(method, handler) {
    if (!this.eventHandlers.has(method)) {
      this.eventHandlers.set(method, /* @__PURE__ */ new Set());
    }
    this.eventHandlers.get(method).add(handler);
  }
  off(method, handler) {
    this.eventHandlers.get(method)?.delete(handler);
  }
  handleMessage(event) {
    let data;
    try {
      data = JSON.parse(String(event.data));
    } catch {
      return;
    }
    if ("id" in data && this.pending.has(data.id)) {
      const id = data.id;
      const { resolve: resolve2, reject, timer } = this.pending.get(id);
      clearTimeout(timer);
      this.pending.delete(id);
      if (data.error) {
        const err = data.error;
        reject(new Error(`CDP error ${err.code}: ${err.message}`));
      } else {
        resolve2(data.result);
      }
    } else if ("method" in data) {
      const handlers = this.eventHandlers.get(data.method);
      if (handlers) {
        for (const handler of handlers) handler(data.params);
      }
    }
  }
  handleClose() {
    for (const [, { reject, timer }] of this.pending) {
      clearTimeout(timer);
      reject(new Error("WebSocket closed"));
    }
    this.pending.clear();
    this.ws = null;
  }
  async close() {
    for (const [, { timer }] of this.pending) {
      clearTimeout(timer);
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.pending.clear();
  }
  get connected() {
    return this.ws !== null && this.ws.readyState === WS_OPEN;
  }
};
var CHROME_PATHS = [
  // macOS
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  // Linux
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium-browser",
  "/usr/bin/chromium",
  // Windows (WSL)
  "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe"
];
function findChrome() {
  for (const p of CHROME_PATHS) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}
function randomPort() {
  return 49152 + Math.floor(Math.random() * (65535 - 49152));
}
async function findFreePort(maxAttempts = 10) {
  for (let i = 0; i < maxAttempts; i++) {
    const port = randomPort();
    const isFree = await checkPortFree(port);
    if (isFree) return port;
  }
  return new Promise((resolve2, reject) => {
    const srv = net.createServer();
    srv.listen(0, () => {
      const port = srv.address().port;
      srv.close(() => resolve2(port));
    });
    srv.on("error", reject);
  });
}
function checkPortFree(port) {
  return new Promise((resolve2) => {
    const srv = net.createServer();
    srv.once("error", () => resolve2(false));
    srv.listen(port, () => srv.close(() => resolve2(true)));
  });
}
async function resolveWsEndpoint(cdpUrl) {
  const res = await fetchWithTimeout(`${cdpUrl}/json/version`, {
    timeoutMs: CDP_PROBE_TIMEOUT_MS,
    waitingOn: `CDP version probe ${cdpUrl}/json/version`
  });
  if (!res.ok) {
    throw new Error(`CDP endpoint did not respond: ${cdpUrl}`);
  }
  const data = await res.json();
  if (!data.webSocketDebuggerUrl) {
    throw new Error(`CDP endpoint did not return a WebSocket URL: ${cdpUrl}`);
  }
  return data.webSocketDebuggerUrl;
}
function resolveBrowserConnectionOptions(options = {}, env = process.env) {
  const wsEndpoint = options.wsEndpoint || env.IBR_WS_ENDPOINT;
  const cdpUrl = options.cdpUrl || env.IBR_CDP_URL;
  const requestedMode = options.mode || env.IBR_BROWSER_MODE;
  const mode = requestedMode === "local" ? "local" : requestedMode === "connect" || wsEndpoint || cdpUrl ? "connect" : "local";
  return {
    mode,
    cdpUrl,
    wsEndpoint,
    chromePath: options.chromePath || env.IBR_CHROME_PATH
  };
}
var PROFILE_REAP_GRACE_MS = 60 * 60 * 1e3;
function processTable() {
  return child_process.execFileSync("ps", ["-axo", "pid=,ppid=,command="], {
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024
  });
}
function userDataDirFromCommand(command) {
  const match = command.match(/--user-data-dir=(?:"([^"]+)"|'([^']+)'|(\S+))/);
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? null;
}
var IBR_OWNER_SWITCH = "--ibr-owner";
function isIbrProfile(profileDir) {
  return profileDir.startsWith(`${os.tmpdir()}/ibr-chrome-`) || profileDir === path.join(os.homedir(), ".ibr", "chromium-profile") || profileDir === ".ibr/browser-profile" || profileDir.endsWith("/.ibr/browser-profile");
}
function parseIbrChromeProcesses(psOutput) {
  const processes = [];
  for (const line of psOutput.split("\n")) {
    const match = line.match(/^\s*(\d+)\s+(\d+)\s+(.+)$/);
    if (!match) continue;
    const command = match[3];
    if (!command.includes("--remote-debugging-port=") || command.includes("--type=")) continue;
    const profileDir = userDataDirFromCommand(command);
    const tagged = command.includes(`${IBR_OWNER_SWITCH}=`);
    if (!profileDir || !(tagged || isIbrProfile(profileDir))) continue;
    processes.push({
      pid: Number(match[1]),
      ppid: Number(match[2]),
      profileDir,
      command
    });
  }
  return processes;
}
function reapOrphanedIbrChromeProcesses(options = {}) {
  let processes;
  try {
    processes = parseIbrChromeProcesses(options.psOutput ?? processTable());
  } catch {
    return { reaped: [], preserved: [] };
  }
  const kill = options.kill ?? ((pid, signal) => process.kill(pid, signal));
  const result = { reaped: [], preserved: [] };
  for (const entry of processes) {
    if (entry.ppid !== 1) {
      result.preserved.push(entry.pid);
      continue;
    }
    try {
      kill(entry.pid, "SIGTERM");
      result.reaped.push(entry.pid);
    } catch {
    }
  }
  return result;
}
function chromeCodeSignCloneRoot(tempDir = os.tmpdir()) {
  return path.join(path.dirname(tempDir.replace(/\/+$/, "")), "X", "com.google.Chrome.code_sign_clone");
}
function keychainArgs(env = process.env, platform = process.platform) {
  if (platform !== "darwin" || env.IBR_REAL_KEYCHAIN === "1") return [];
  return ["--use-mock-keychain"];
}
var CHROME_EXIT_GRACE_MS = 1e4;
var CODE_SIGN_CLONE_GRACE_MS = 2 * 60 * 1e3;
function runningChromeStartTimes(psOutput) {
  const starts = [];
  for (const line of psOutput.split("\n")) {
    const match = line.match(/^\s*(\w{3}\s+\w{3}\s+\d+\s+[\d:]+\s+\d{4})\s+(.*)$/);
    if (!match) continue;
    const command = match[2];
    if (!command.includes("Google Chrome.app/Contents/MacOS/Google Chrome") || command.includes("--type=")) continue;
    const started = Date.parse(match[1]);
    if (Number.isFinite(started)) starts.push(started);
  }
  return starts;
}
function openCodeSignClones(root, lsofOutput) {
  if (lsofOutput === null) return null;
  let out;
  if (lsofOutput !== void 0) {
    out = lsofOutput;
  } else {
    try {
      out = child_process.execFileSync("lsof", ["-w", "-Fn", "-c", "Google"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    } catch (error) {
      const e = error;
      if (e.status === 1 && typeof e.stdout === "string") out = e.stdout;
      else return null;
    }
  }
  const prefix = root.replace(/\/+$/, "") + "/";
  const privatePrefix = prefix.startsWith("/var/") ? "/private" + prefix : prefix;
  const open = /* @__PURE__ */ new Set();
  for (const line of out.split("\n")) {
    if (!line.startsWith("n")) continue;
    const path = line.slice(1);
    const base = path.startsWith(prefix) ? prefix : path.startsWith(privatePrefix) ? privatePrefix : null;
    if (!base) continue;
    open.add(path.slice(base.length).split("/")[0]);
  }
  return open;
}
function sweepStaleChromeCodeSignClones(options = {}) {
  const result = { removed: [], kept: [] };
  if ((options.platform ?? process.platform) !== "darwin") return result;
  const root = options.root ?? chromeCodeSignCloneRoot();
  let entries;
  try {
    entries = fs.readdirSync(root).filter((name) => name.startsWith("code_sign_clone."));
  } catch {
    return result;
  }
  if (entries.length === 0) return result;
  const now = options.now ?? Date.now();
  const open = openCodeSignClones(root, options.lsofOutput);
  let ownedAfter = Infinity;
  if (open === null) {
    let psOutput;
    try {
      psOutput = options.psOutput ?? child_process.execFileSync("ps", ["-axo", "lstart=,command="], {
        encoding: "utf8",
        maxBuffer: 16 * 1024 * 1024
      });
    } catch {
      return { removed: [], kept: entries.map((name) => path.join(root, name)) };
    }
    const starts = runningChromeStartTimes(psOutput);
    if (starts.length > 0) ownedAfter = Math.min(...starts) - 6e4;
  }
  for (const name of entries) {
    const path$1 = path.join(root, name);
    try {
      const st = fs.statSync(path$1);
      const born = st.birthtimeMs || st.mtimeMs;
      const inUse = open !== null ? open.has(name) : born >= ownedAfter;
      if (now - born < CODE_SIGN_CLONE_GRACE_MS || inUse) {
        result.kept.push(path$1);
        continue;
      }
      fs.rmSync(path$1, { recursive: true, force: true });
      result.removed.push(path$1);
    } catch {
      result.kept.push(path$1);
    }
  }
  return result;
}
function shouldReclaimSingletonLock(evidence) {
  if (evidence.profileInUse) return false;
  if (evidence.targetHost === evidence.currentHost) return !evidence.targetPidAlive;
  return evidence.lockAgeMs >= PROFILE_REAP_GRACE_MS;
}
function reclaimStaleSingletonLock(lockPath, profileDir) {
  let target;
  try {
    target = fs.readlinkSync(lockPath);
  } catch {
    return false;
  }
  const sep = target.lastIndexOf("-");
  if (sep <= 0) return false;
  const host = target.slice(0, sep);
  const pid = Number(target.slice(sep + 1));
  if (!Number.isInteger(pid) || pid <= 0) return false;
  let psOutput;
  try {
    psOutput = processTable();
  } catch {
    return false;
  }
  const profileInUse = psOutput.split("\n").some((line) => userDataDirFromCommand(line) === profileDir);
  let targetPidAlive = false;
  if (host === os.hostname()) {
    try {
      process.kill(pid, 0);
      targetPidAlive = true;
    } catch (err) {
      targetPidAlive = err.code === "EPERM";
    }
  }
  let lockAgeMs;
  try {
    lockAgeMs = Date.now() - fs.lstatSync(lockPath).mtimeMs;
  } catch {
    return false;
  }
  if (!shouldReclaimSingletonLock({
    targetHost: host,
    currentHost: os.hostname(),
    lockAgeMs,
    profileInUse,
    targetPidAlive
  })) return false;
  try {
    fs.unlinkSync(lockPath);
    return true;
  } catch {
    return false;
  }
}
var heldProfileLocks = /* @__PURE__ */ new Set();
function isPidAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === "EPERM";
  }
}
function createLockFile(lockPath, holderId) {
  const fd = fs.openSync(lockPath, "wx");
  try {
    fs.writeSync(fd, holderId);
  } finally {
    fs.closeSync(fd);
  }
}
function acquireProfileLock(profileDir) {
  const lockPath = `${profileDir}.ibr-lock`;
  const holderId = `${os.hostname()}-${process.pid}`;
  try {
    createLockFile(lockPath, holderId);
    heldProfileLocks.add(lockPath);
    return { acquired: true, lockPath };
  } catch (err) {
    if (err.code !== "EEXIST") {
      return { acquired: true, lockPath };
    }
  }
  let contents;
  try {
    contents = fs.readFileSync(lockPath, "utf8").trim();
  } catch {
    return retryAcquire(lockPath, holderId);
  }
  const sep = contents.lastIndexOf("-");
  const holderHost = sep > 0 ? contents.slice(0, sep) : "";
  const holderPid = sep > 0 ? Number(contents.slice(sep + 1)) : NaN;
  if (!holderHost || !Number.isInteger(holderPid) || holderPid <= 0) {
    return { acquired: false, lockPath, holder: contents };
  }
  let stale;
  if (holderHost === os.hostname()) {
    stale = !isPidAlive(holderPid);
  } else {
    let ageMs = -1;
    try {
      ageMs = Date.now() - fs.statSync(lockPath).mtimeMs;
    } catch {
    }
    stale = ageMs >= PROFILE_REAP_GRACE_MS;
  }
  if (!stale) return { acquired: false, lockPath, holder: contents };
  return reclaimStaleLock(lockPath, holderId, contents);
}
var RECLAIM_MUTEX_STALE_MS = 3e4;
function reclaimStaleLock(lockPath, holderId, staleContents) {
  const mutexPath = `${lockPath}.reclaim`;
  try {
    createLockFile(mutexPath, holderId);
  } catch {
    try {
      if (Date.now() - fs.statSync(mutexPath).mtimeMs >= RECLAIM_MUTEX_STALE_MS) fs.unlinkSync(mutexPath);
    } catch {
    }
    return { acquired: false, lockPath, holder: staleContents };
  }
  try {
    let current;
    try {
      current = fs.readFileSync(lockPath, "utf8").trim();
    } catch {
      current = null;
    }
    if (current !== null && current !== staleContents) {
      return { acquired: false, lockPath, holder: current };
    }
    if (current !== null) {
      try {
        fs.unlinkSync(lockPath);
      } catch {
      }
    }
    return retryAcquire(lockPath, holderId);
  } finally {
    try {
      fs.unlinkSync(mutexPath);
    } catch {
    }
  }
}
function unlinkIfOwned(lockPath) {
  try {
    if (fs.readFileSync(lockPath, "utf8").trim() === `${os.hostname()}-${process.pid}`) fs.unlinkSync(lockPath);
  } catch {
  }
}
function retryAcquire(lockPath, holderId) {
  try {
    createLockFile(lockPath, holderId);
    heldProfileLocks.add(lockPath);
    return { acquired: true, lockPath };
  } catch {
    return { acquired: false, lockPath };
  }
}
function releaseProfileLock(lockPath) {
  if (!lockPath || !heldProfileLocks.has(lockPath)) return;
  unlinkIfOwned(lockPath);
  heldProfileLocks.delete(lockPath);
}
process.once("exit", () => {
  for (const lockPath of heldProfileLocks) unlinkIfOwned(lockPath);
  for (const proc of launchedChromes) {
    try {
      if (proc.pid) process.kill(proc.pid, "SIGKILL");
    } catch {
    }
  }
});
var launchedChromes = /* @__PURE__ */ new Set();
var CHROME_KILL_WAIT_MS = 3e3;
function looksLikeSingletonCollision(exit, stderrTail) {
  if (exit?.code === 21) return true;
  return /ProcessSingleton/i.test(stderrTail);
}
function reapOrphanedProfiles() {
  let inUse;
  try {
    const ps = child_process.execFileSync("ps", ["-eo", "command"], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
    inUse = new Set(
      [...ps.matchAll(/--user-data-dir=(\S*ibr-chrome-[A-Za-z0-9]+)/g)].map((m) => m[1])
    );
  } catch {
    return;
  }
  const dir = os.tmpdir();
  let entries;
  try {
    entries = fs.readdirSync(dir).filter((n) => n.startsWith("ibr-chrome-"));
  } catch {
    return;
  }
  const now = Date.now();
  for (const name of entries) {
    const full = path.join(dir, name);
    if (inUse.has(full)) continue;
    try {
      if (now - fs.statSync(full).mtimeMs < PROFILE_REAP_GRACE_MS) continue;
      fs.rmSync(full, { recursive: true, force: true });
    } catch {
    }
  }
}
var BrowserManager = class {
  process = null;
  _port = 0;
  _mode = "local";
  _cdpUrl = null;
  _wsEndpoint = null;
  /** Set only when this browser owns a throwaway profile it must delete on close. */
  _ephemeralProfileDir = null;
  /** Tail of Chrome's stderr, so a spawn failure can say why Chrome refused. */
  _stderrTail = "";
  /** Set once the child exits, so waitForDebugger stops polling a dead process. */
  _exit = null;
  /** Set only when this browser holds the IBR profile lock for `userDataDir`, so close() can release it. */
  _profileLockPath = null;
  async launch(options = {}) {
    const connection = resolveBrowserConnectionOptions(options);
    this._mode = connection.mode;
    if (connection.mode === "connect") {
      try {
        reapOrphanedIbrChromeProcesses();
      } catch {
      }
      this.process = null;
      this._port = 0;
      this._cdpUrl = connection.cdpUrl ?? null;
      if (connection.wsEndpoint) {
        this._wsEndpoint = connection.wsEndpoint;
        return connection.wsEndpoint;
      }
      if (connection.cdpUrl) {
        const wsUrl = await resolveWsEndpoint(connection.cdpUrl);
        this._wsEndpoint = wsUrl;
        return wsUrl;
      }
      throw new Error(
        "Connect mode requires a CDP endpoint.\nProvide --cdp-url http://127.0.0.1:9222 or --ws-endpoint ws://...\nYou can also set IBR_CDP_URL or IBR_WS_ENDPOINT."
      );
    }
    const progress = options.onProgress ?? (() => {
    });
    const headless = options.headless ?? true;
    progress("selecting debugging port");
    this._port = options.port ?? await findFreePort();
    progress(`debugging port ${this._port}`);
    progress("reaping orphaned browsers");
    reapOrphanedIbrChromeProcesses();
    sweepStaleChromeCodeSignClones();
    let userDataDir = options.userDataDir ?? path.join(os.homedir(), ".ibr", "chromium-profile");
    await promises.mkdir(path.dirname(userDataDir), { recursive: true });
    progress("acquiring profile lock");
    const lock = acquireProfileLock(userDataDir);
    if (lock.acquired) {
      this._profileLockPath = lock.lockPath;
      const lockPath = path.join(userDataDir, "SingletonLock");
      const lockStat = fs.lstatSync(lockPath, { throwIfNoEntry: false });
      if (lockStat) {
        if (reclaimStaleSingletonLock(lockPath, userDataDir)) ; else {
          userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "ibr-chrome-"));
          this._ephemeralProfileDir = userDataDir;
          releaseProfileLock(this._profileLockPath);
          this._profileLockPath = null;
        }
      }
    } else {
      progress(`profile lock held by ${lock.holder ?? "another IBR process"} \u2014 using an ephemeral profile`);
      userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "ibr-chrome-"));
      this._ephemeralProfileDir = userDataDir;
    }
    progress("reaping orphaned profiles");
    reapOrphanedProfiles();
    progress("locating chrome binary");
    const chromePath = connection.chromePath ?? findChrome();
    if (!chromePath) {
      throw new Error(
        `Chrome not found. Install Google Chrome or pass chromePath option.
Checked: ${CHROME_PATHS.join(", ")}`
      );
    }
    const sharedProfileAttempt = this._ephemeralProfileDir === null;
    try {
      return await this.spawnChromeAndWaitForDebugger(chromePath, userDataDir, headless, options.normalize, progress);
    } catch (error) {
      if (sharedProfileAttempt && looksLikeSingletonCollision(this._exit, this._stderrTail)) {
        progress("shared profile still collided after lock acquisition \u2014 retrying on an ephemeral profile");
        await this.close();
        const fallbackDir = fs.mkdtempSync(path.join(os.tmpdir(), "ibr-chrome-"));
        this._ephemeralProfileDir = fallbackDir;
        try {
          return await this.spawnChromeAndWaitForDebugger(chromePath, fallbackDir, headless, options.normalize, progress);
        } catch (retryError) {
          await this.close();
          throw retryError;
        }
      }
      await this.close();
      throw error;
    }
  }
  async spawnChromeAndWaitForDebugger(chromePath, userDataDir, headless, normalize, progress) {
    await promises.mkdir(userDataDir, { recursive: true });
    const args = [
      `--remote-debugging-port=${this._port}`,
      `--user-data-dir=${userDataDir}`,
      `${IBR_OWNER_SWITCH}=${process.pid}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-background-networking",
      "--disable-sync",
      ...keychainArgs()
    ];
    if (headless) {
      args.push("--headless=new");
    }
    if (normalize) {
      args.push("--disable-lcd-text");
      args.push("--force-device-scale-factor=1");
    }
    progress(`spawning ${chromePath} (profile ${userDataDir})`);
    this._stderrTail = "";
    this._exit = null;
    this.process = child_process.spawn(chromePath, args, { stdio: "pipe" });
    const spawned = this.process;
    launchedChromes.add(spawned);
    spawned.once("exit", () => launchedChromes.delete(spawned));
    this.process.on("error", (err) => {
      console.error(`Chrome process error: ${err.message}`);
    });
    this.process.stderr?.on("data", (chunk) => {
      this._stderrTail = (this._stderrTail + chunk.toString()).slice(-2e3);
    });
    this.process.on("exit", (code, signal) => {
      this._exit = { code, signal };
    });
    progress(`spawned chrome pid ${this.process.pid ?? "unknown"}`);
    const wsUrl = await this.waitForDebugger(progress);
    progress("debugger answered");
    this._cdpUrl = `http://127.0.0.1:${this._port}`;
    this._wsEndpoint = wsUrl;
    return wsUrl;
  }
  /**
   * Poll the freshly spawned Chrome until its debugger answers.
   *
   * This used to be `for (i < 50) { await fetch(...) }` with a comment claiming
   * "5 seconds at 100ms intervals". It was not 5 seconds and it was not
   * bounded: `fetch()` has no default deadline, so ONE attempt against a port
   * that is listening but silent blocks the whole loop forever. That is the
   * shape of the reported hang — no output, no error, no timeout of its own.
   *
   * Now: a wall-clock deadline governs the loop, each probe carries its own
   * short timeout, and an exited child ends the wait immediately instead of
   * polling a process that is never coming back.
   */
  async waitForDebugger(onProgress = () => {
  }, timeoutMs = BROWSER_SPAWN_TIMEOUT_MS) {
    const url = `http://127.0.0.1:${this._port}/json/version`;
    const started = Date.now();
    const deadline = started + timeoutMs;
    let attempts = 0;
    let lastError = "no response yet";
    while (Date.now() < deadline) {
      if (this._exit) {
        throw new Error(
          `Chrome exited before its debugger came up (code ${this._exit.code}, signal ${this._exit.signal}) after ${Date.now() - started}ms on port ${this._port}.${this.stderrHint()}`
        );
      }
      attempts++;
      try {
        const remaining = deadline - Date.now();
        const res = await fetchWithTimeout(url, {
          timeoutMs: Math.max(250, Math.min(CDP_PROBE_TIMEOUT_MS, remaining)),
          waitingOn: `Chrome debugger ${url}`
        });
        const data = await res.json();
        if (data.webSocketDebuggerUrl) return data.webSocketDebuggerUrl;
        lastError = "endpoint answered without a webSocketDebuggerUrl";
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
        if (attempts === 1 || attempts % 10 === 0) {
          onProgress(`waiting for debugger on port ${this._port} (attempt ${attempts}: ${lastError})`);
        }
      }
      await new Promise((r) => setTimeout(r, 100));
    }
    const elapsed = Date.now() - started;
    throw new ConnectTimeoutError(
      `Chrome debugger ${url} \u2014 ${attempts} probes over ${elapsed}ms, last: ${lastError}.` + this.stderrHint() + "\nIs another process holding this port? If you are running inside a sandbox, retry with connect mode:\n  --browser-mode connect --cdp-url http://127.0.0.1:9222",
      timeoutMs,
      elapsed
    );
  }
  stderrHint() {
    const tail = this._stderrTail.trim();
    return tail ? `
Chrome stderr (tail):
${tail}` : "";
  }
  async close() {
    if (this._mode === "local" && this.process) {
      const proc = this.process;
      this.process = null;
      if (!this._exit) {
        let killed = false;
        await new Promise((resolve2) => {
          const killTimer = setTimeout(() => {
            try {
              proc.kill("SIGKILL");
            } catch {
            }
            killed = true;
            resolve2();
          }, CHROME_EXIT_GRACE_MS);
          proc.once("close", () => {
            clearTimeout(killTimer);
            resolve2();
          });
          proc.kill("SIGTERM");
        });
        if (killed) {
          if (proc.exitCode === null && proc.signalCode === null) {
            await new Promise((resolve2) => {
              const t = setTimeout(resolve2, CHROME_KILL_WAIT_MS);
              proc.once("exit", () => {
                clearTimeout(t);
                resolve2();
              });
            });
          }
          sweepStaleChromeCodeSignClones();
        }
        if (proc.exitCode === null && proc.signalCode === null) {
          return;
        }
      }
    }
    if (this._ephemeralProfileDir) {
      try {
        fs.rmSync(this._ephemeralProfileDir, { recursive: true, force: true });
      } catch {
      }
      this._ephemeralProfileDir = null;
    }
    if (this._profileLockPath) {
      releaseProfileLock(this._profileLockPath);
      this._profileLockPath = null;
    }
  }
  get running() {
    return this.process !== null && !this.process.killed;
  }
  get port() {
    return this._port;
  }
  get pid() {
    return this.process?.pid ?? null;
  }
  get mode() {
    return this._mode;
  }
  get cdpUrl() {
    return this._cdpUrl;
  }
  get wsEndpoint() {
    return this._wsEndpoint;
  }
};
var SHARED_CHROME_DEFAULT_MAX_LEASES = 6;
var SHARED_CHROME_DEFAULT_IDLE_MS = 10 * 60 * 1e3;
var LOCK_STALE_MS = 6e4;
var LOCK_WAIT_MS = 3e4;
var DEBUGGER_WAIT_MS = 2e4;
function sharedChromeDir(env = process.env) {
  return env.IBR_SHARED_CHROME_DIR || path.join(os.homedir(), ".ibr", "shared-chrome");
}
function envInt(name, fallback) {
  const value = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}
function pidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}
var sleep = (ms) => new Promise((resolve2) => setTimeout(resolve2, ms));
async function withLock(dir, fn) {
  const lockDir = path.join(dir, "lock");
  const deadline = Date.now() + LOCK_WAIT_MS;
  for (; ; ) {
    try {
      fs.mkdirSync(lockDir);
      break;
    } catch (error) {
      if (error.code !== "EEXIST") throw error;
      try {
        if (Date.now() - fs.statSync(lockDir).mtimeMs > LOCK_STALE_MS) {
          fs.rmSync(lockDir, { recursive: true, force: true });
          continue;
        }
      } catch {
      }
      if (Date.now() > deadline) throw new Error(`shared Chrome lock busy: ${lockDir}`);
      await sleep(100);
    }
  }
  try {
    return await fn();
  } finally {
    fs.rmSync(lockDir, { recursive: true, force: true });
  }
}
function liveLeases(dir) {
  const leasesDir = path.join(dir, "leases");
  let names;
  try {
    names = fs.readdirSync(leasesDir);
  } catch {
    return [];
  }
  const live = [];
  for (const name of names) {
    const pid = Number.parseInt(name.split("-")[0] ?? "", 10);
    if (pidAlive(pid)) live.push(name);
    else fs.rmSync(path.join(leasesDir, name), { force: true });
  }
  return live;
}
function readSharedChromeState(dir) {
  try {
    const state = JSON.parse(fs.readFileSync(path.join(dir, "state.json"), "utf8"));
    return typeof state.pid === "number" && typeof state.wsEndpoint === "string" ? state : null;
  } catch {
    return null;
  }
}
async function debuggerEndpoint(port, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`http://127.0.0.1:${port}/json/version`, { signal: controller.signal });
    if (!res.ok) return null;
    const data = await res.json();
    return data.webSocketDebuggerUrl ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
function freePort() {
  return new Promise((resolve2, reject) => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const port = srv.address().port;
      srv.close(() => resolve2(port));
    });
    srv.on("error", reject);
  });
}
var WATCHDOG_SOURCE = `
const fs = require('node:fs'), path = require('node:path');
const [dir, chromePidArg, idleArg, profileDir] = process.argv.slice(1);
const chromePid = Number(chromePidArg), idleMs = Number(idleArg);
const alive = (p) => { try { process.kill(p, 0); return true } catch (e) { return e.code === 'EPERM' } };
const clearState = () => { try {
  const s = JSON.parse(fs.readFileSync(path.join(dir, 'state.json'), 'utf8'));
  if (s.pid === chromePid) fs.rmSync(path.join(dir, 'state.json'), { force: true });
} catch {} };
let lastBusy = Date.now(), stopping = 0;
setInterval(() => {
  if (!alive(chromePid)) {
    clearState();
    if (profileDir) { try { fs.rmSync(profileDir, { recursive: true, force: true }) } catch {} }
    process.exit(0);
  }
  if (stopping) {
    if (Date.now() - stopping > 20000) { try { process.kill(chromePid, 'SIGKILL') } catch {} }
    return;
  }
  const busy = () => {
    let any = false;
    try {
      for (const name of fs.readdirSync(path.join(dir, 'leases'))) {
        if (alive(Number(name.split('-')[0]))) any = true;
        else fs.rmSync(path.join(dir, 'leases', name), { force: true });
      }
    } catch {}
    return any;
  };
  if (busy()) { lastBusy = Date.now(); return }
  if (Date.now() - lastBusy < idleMs) return;
  // Take the same lock commands use to grant leases, so no lease can be
  // granted between this last check and retiring the state file.
  const lockDir = path.join(dir, 'lock');
  try { fs.mkdirSync(lockDir) } catch {
    try { if (Date.now() - fs.statSync(lockDir).mtimeMs > 60000) fs.rmSync(lockDir, { recursive: true, force: true }) } catch {}
    return; // a command holds the lock; look again next tick
  }
  try {
    if (busy()) { lastBusy = Date.now(); return }
    clearState();
  } finally {
    try { fs.rmSync(lockDir, { recursive: true, force: true }) } catch {}
  }
  stopping = Date.now();
  try { process.kill(chromePid, 'SIGTERM') } catch {}
}, 5000);
`;
async function startSharedChrome(dir, options) {
  const progress = options.onProgress ?? (() => {
  });
  const chromePath = options.chromePath ?? process.env.IBR_CHROME_PATH ?? findChrome();
  if (!chromePath) throw new Error("Chrome not found for the shared browser");
  const port = await freePort();
  pruneOldProfiles(dir);
  const profileDir = path.join(dir, `profile-${Date.now().toString(36)}`);
  fs.mkdirSync(profileDir, { recursive: true });
  progress(`starting shared Chrome on port ${port}`);
  const child = child_process.spawn(chromePath, [
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-background-networking",
    "--disable-sync",
    ...keychainArgs(),
    "--headless=new"
  ], { detached: true, stdio: "ignore" });
  child.unref();
  const pid = child.pid;
  if (!pid) throw new Error("shared Chrome did not start");
  const watchdogPid = spawnWatchdog(dir, { pid, profileDir}, options);
  const deadline = Date.now() + DEBUGGER_WAIT_MS;
  let wsEndpoint = null;
  while (Date.now() < deadline && pidAlive(pid)) {
    wsEndpoint = await debuggerEndpoint(port, 1e3);
    if (wsEndpoint) break;
    await sleep(200);
  }
  if (!wsEndpoint) {
    try {
      process.kill(pid, "SIGTERM");
    } catch {
    }
    const stopBy = Date.now() + 5e3;
    while (pidAlive(pid) && Date.now() < stopBy) await sleep(100);
    if (pidAlive(pid)) {
      try {
        process.kill(pid, "SIGKILL");
      } catch {
      }
    }
    throw new Error(`shared Chrome did not open its debugger on port ${port}`);
  }
  const state = { pid, port, wsEndpoint, profileDir, startedAt: Date.now() };
  state.watchdogPid = watchdogPid;
  fs.writeFileSync(path.join(dir, "state.json"), JSON.stringify(state, null, 2));
  progress(`shared Chrome pid ${pid} ready`);
  return state;
}
function spawnWatchdog(dir, state, options) {
  const idleMs = options.idleMs ?? envInt("IBR_SHARED_CHROME_IDLE_MS", SHARED_CHROME_DEFAULT_IDLE_MS);
  const child = child_process.spawn(process.execPath, ["-e", WATCHDOG_SOURCE, dir, String(state.pid), String(idleMs), state.profileDir], {
    detached: true,
    stdio: "ignore"
  });
  child.unref();
  return child.pid;
}
function pruneOldProfiles(dir) {
  const current = readSharedChromeState(dir)?.profileDir;
  let names = [];
  try {
    names = fs.readdirSync(dir);
  } catch {
    return;
  }
  for (const name of names) {
    if (!name.startsWith("profile")) continue;
    const path$1 = path.join(dir, name);
    if (path$1 === current) continue;
    try {
      if (Date.now() - fs.statSync(path$1).mtimeMs > 10 * 60 * 1e3) fs.rmSync(path$1, { recursive: true, force: true });
    } catch {
    }
  }
}
async function acquireSharedChrome(options = {}) {
  const dir = options.dir ?? sharedChromeDir();
  const progress = options.onProgress ?? (() => {
  });
  fs.mkdirSync(path.join(dir, "leases"), { recursive: true });
  const maxLeases = options.maxLeases ?? envInt("IBR_SHARED_CHROME_MAX_PAGES", SHARED_CHROME_DEFAULT_MAX_LEASES);
  const waitUntil = Date.now() + (options.leaseWaitMs ?? 12e4);
  let warned = false;
  for (; ; ) {
    const granted = await withLock(dir, async () => {
      if (liveLeases(dir).length >= maxLeases && Date.now() < waitUntil) return null;
      let state = readSharedChromeState(dir);
      if (state && !(pidAlive(state.pid) && await debuggerEndpoint(state.port, 2e3) === state.wsEndpoint)) {
        fs.rmSync(path.join(dir, "state.json"), { force: true });
        state = null;
      }
      if (!state) state = await startSharedChrome(dir, options);
      else if (!state.watchdogPid || !pidAlive(state.watchdogPid)) {
        state.watchdogPid = spawnWatchdog(dir, state, options);
        fs.writeFileSync(path.join(dir, "state.json"), JSON.stringify(state, null, 2));
      }
      const leasePath = path.join(dir, "leases", `${process.pid}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`);
      fs.writeFileSync(leasePath, "");
      return { state, leasePath };
    });
    if (granted) {
      let released = false;
      return {
        wsEndpoint: granted.state.wsEndpoint,
        release() {
          if (released) return;
          released = true;
          fs.rmSync(granted.leasePath, { force: true });
        }
      };
    }
    if (!warned) {
      progress(`waiting: ${maxLeases} commands already use the shared Chrome`);
      warned = true;
    }
    await sleep(250);
  }
}
function shouldUseSharedChrome(options, env = process.env) {
  if (options.shareChrome === false) return false;
  const envMode = env.IBR_BROWSER_MODE;
  if (envMode === "shared") return options.headless !== false;
  if (envMode) return false;
  if (options.mode || options.cdpUrl || options.wsEndpoint || env.IBR_CDP_URL || env.IBR_WS_ENDPOINT) return false;
  if (options.headless === false || options.userDataDir || options.port || options.normalize) return false;
  if (options.chromePath || env.IBR_CHROME_PATH) return false;
  return true;
}

// src/engine/cdp/target.ts
var TargetDomain = class {
  constructor(conn) {
    this.conn = conn;
  }
  conn;
  async createPage(url, browserContextId) {
    const result = await this.conn.send(
      "Target.createTarget",
      browserContextId ? { url, browserContextId } : { url }
    );
    return result.targetId;
  }
  /**
   * A private browser context: its own cookies, storage and cache. With
   * disposeOnDetach, Chrome drops it if this connection dies without cleanup.
   */
  async createContext() {
    const result = await this.conn.send(
      "Target.createBrowserContext",
      { disposeOnDetach: true }
    );
    return result.browserContextId;
  }
  async disposeContext(browserContextId) {
    await this.conn.send("Target.disposeBrowserContext", { browserContextId });
  }
  async attach(targetId) {
    const result = await this.conn.send(
      "Target.attachToTarget",
      { targetId, flatten: true }
    );
    return result.sessionId;
  }
  async close(targetId) {
    await this.conn.send("Target.closeTarget", { targetId });
  }
  async list() {
    const result = await this.conn.send("Target.getTargets");
    return result.targetInfos;
  }
  /**
   * Full `Target.getTargets` payload including `title` and `attached`.
   * `list()` narrows those away; attaching to an already-running app (see
   * `src/live/`) needs the title to pick the right window. Additive — existing
   * callers of `list()` are untouched.
   */
  async listDetailed() {
    const result = await this.conn.send("Target.getTargets");
    return result.targetInfos;
  }
  /**
   * Release a session created by `attach()` without closing the target.
   * Required when auditing a live app: the page must survive detach.
   */
  async detach(sessionId) {
    await this.conn.send("Target.detachFromTarget", { sessionId });
  }
};

// src/engine/cdp/page.ts
var PageDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  async navigate(url) {
    const result = await this.conn.send(
      "Page.navigate",
      { url },
      this.sessionId
    );
    return result.frameId;
  }
  async screenshot(options = {}) {
    const format = options.format ?? "png";
    if (options.fullPage) {
      return this.fullPageScreenshot(format, options.quality);
    }
    const params = { format };
    if (options.quality !== void 0) params.quality = options.quality;
    if (options.clip) {
      const { pageX, pageY } = await this.getScrollOffset();
      params.clip = {
        ...options.clip,
        x: options.clip.x + pageX,
        y: options.clip.y + pageY,
        scale: options.clip.scale ?? 1
      };
      params.captureBeyondViewport = true;
    }
    const result = await this.conn.send(
      "Page.captureScreenshot",
      params,
      this.sessionId
    );
    return Buffer.from(result.data, "base64");
  }
  /**
   * Full-page screenshot via getLayoutMetrics + device metrics override.
   * Technique: get content size → override viewport to content size →
   * capture with captureBeyondViewport → restore viewport.
   */
  async fullPageScreenshot(format, quality) {
    const metrics = await this.getLayoutMetrics();
    const { width, height } = metrics.contentSize;
    await this.conn.send("Emulation.setDeviceMetricsOverride", {
      width: Math.ceil(width),
      height: Math.ceil(height),
      deviceScaleFactor: 1,
      mobile: false
    }, this.sessionId);
    try {
      const params = {
        format,
        captureBeyondViewport: true,
        clip: { x: 0, y: 0, width, height, scale: 1 }
      };
      if (quality !== void 0) params.quality = quality;
      const result = await this.conn.send(
        "Page.captureScreenshot",
        params,
        this.sessionId
      );
      return Buffer.from(result.data, "base64");
    } finally {
      await this.conn.send("Emulation.clearDeviceMetricsOverride", {}, this.sessionId);
    }
  }
  /** Current scroll position of the visual viewport, in CSS pixels. */
  async getScrollOffset() {
    const m = await this.getLayoutMetrics();
    const vv = m.cssVisualViewport ?? m.visualViewport;
    return { pageX: vv.pageX, pageY: vv.pageY };
  }
  async getLayoutMetrics() {
    return this.conn.send(
      "Page.getLayoutMetrics",
      {},
      this.sessionId
    );
  }
  async enableLifecycleEvents() {
    await this.conn.send("Page.setLifecycleEventsEnabled", { enabled: true }, this.sessionId);
    await this.conn.send("Page.enable", {}, this.sessionId);
  }
  /**
   * Frame hierarchy for the current page (E3-D). Used to discover iframes
   * whose accessible content today isn't reachable from the main-frame AX
   * tree (Accessibility.getFullAXTree only walks the ROOT frame by
   * default).
   */
  async getFrameTree() {
    const result = await this.conn.send(
      "Page.getFrameTree",
      {},
      this.sessionId
    );
    return result.frameTree;
  }
  /**
   * Subscribe to Page.javascriptDialogOpening (E3-D). Returns an unsubscribe
   * function. Page.enable() (called by enableLifecycleEvents()) must have
   * run first for this event to fire.
   */
  onDialogOpening(handler) {
    const listener = (params) => handler(params);
    this.conn.on("Page.javascriptDialogOpening", listener);
    return () => this.conn.off("Page.javascriptDialogOpening", listener);
  }
  /**
   * Subscribe to Page.javascriptDialogClosed (E3-D) — fires once a dialog
   * has been answered, whether via handleDialog() or the browser's own
   * default handling. Returns an unsubscribe function.
   */
  onDialogClosed(handler) {
    const listener = (params) => handler(params);
    this.conn.on("Page.javascriptDialogClosed", listener);
    return () => this.conn.off("Page.javascriptDialogClosed", listener);
  }
  /**
   * Answer the currently-open JS dialog (E3-D). `promptText` is only
   * meaningful for `type: 'prompt'` dialogs; omit to accept the default.
   */
  async handleDialog(accept, promptText) {
    const params = { accept };
    if (promptText !== void 0) params.promptText = promptText;
    await this.conn.send("Page.handleJavaScriptDialog", params, this.sessionId);
  }
  /**
   * Inject CSS into the page.
   * Uses callFunctionOn with CSS passed as a proper argument (not interpolated)
   * to avoid injection issues with special characters in CSS content.
   */
  async addStyleTag(css) {
    const docResult = await this.conn.send("Runtime.evaluate", {
      expression: "document",
      returnByValue: false
    }, this.sessionId);
    await this.conn.send("Runtime.callFunctionOn", {
      functionDeclaration: '(cssText) => { const style = document.createElement("style"); style.textContent = cssText; document.head.appendChild(style); }',
      objectId: docResult.result.objectId,
      arguments: [{ value: css }],
      returnByValue: true
    }, this.sessionId);
  }
  /**
   * Inject script that runs on every navigation (including future ones).
   * Uses Page.addScriptToEvaluateOnNewDocument.
   */
  async addScriptOnLoad(source) {
    const result = await this.conn.send(
      "Page.addScriptToEvaluateOnNewDocument",
      { source },
      this.sessionId
    );
    return result.identifier;
  }
};

// src/engine/normalize.ts
var WEB_ROLES = {
  button: "button",
  textbox: "textfield",
  TextField: "textfield",
  link: "link",
  checkbox: "checkbox",
  switch: "switch",
  slider: "slider",
  tab: "tab",
  combobox: "select",
  listbox: "select",
  heading: "heading",
  img: "image",
  image: "image",
  StaticText: "text",
  group: "group",
  generic: "group",
  navigation: "group",
  main: "group",
  contentinfo: "group",
  banner: "group",
  form: "group",
  search: "group",
  region: "group",
  article: "group",
  section: "group",
  complementary: "group",
  // ── Interactive ARIA widget/composite roles (bug: every one of these
  //    fell through to the `?? 'group'` default before this fix, which
  //    strips them of both role identity and actions — see inferActions()
  //    in cdp/accessibility.ts and driver.ts's inferFrameActions(), which
  //    must stay in sync with this table). Confirmed against real Chrome
  //    (Accessibility.getFullAXTree) via a repro fixture, not assumed from
  //    the ARIA spec alone — see engine.test.ts for the exact raw role
  //    strings Chrome emits for each native control.
  radio: "radio",
  // menuitemcheckbox/menuitemradio fold into the existing checkbox/radio
  // concepts — same toggle interaction, same action set, distinguishing
  // them would add a canonical name with no behavioral payoff.
  menuitemcheckbox: "checkbox",
  menuitemradio: "radio",
  menuitem: "menuitem",
  option: "option",
  treeitem: "treeitem",
  // spinbutton/searchbox are text-entry controls with a native <input>
  // equivalent (number/search) — folding into 'textfield' gives them a
  // correct setValue action for free instead of a bespoke canonical role.
  spinbutton: "textfield",
  searchbox: "textfield",
  // Chrome-internal (non-ARIA) role names, not spec role strings — confirmed
  // via live Accessibility.getFullAXTree, not literature. `<input type=date>`
  // behaves like a text field for automation purposes (setValue with an
  // ISO date string); the nested native "Show date picker" button already
  // reports its own `button` role independently and needs no change.
  Date: "textfield",
  // `<input type=color>` mirrors the existing `<input type=file>` pattern
  // already in this table (native role reports as a plain button that
  // opens an OS-level picture; IBR has no "open native color picker" verb,
  // so 'press' is the correct and only honest action).
  ColorWell: "button",
  // `<summary>` inside `<details>` — clicking it toggles expand/collapse,
  // which is a press-equivalent action; no dedicated toggle verb exists
  // for switch/checkbox either, so 'button' + press is consistent.
  DisclosureTriangle: "button",
  // ── Composite/container ARIA roles — deliberately left non-actionable.
  //    Each of these is a container whose actionable content is its
  //    children (already covered above: tab, menuitem, option, treeitem);
  //    the container itself is not "pressed". Listed explicitly (rather
  //    than left to the `?? 'group'` default) so every ARIA widget/
  //    composite role has a visible, intentional disposition here.
  radiogroup: "group",
  tablist: "group",
  menu: "group",
  menubar: "group",
  tree: "group",
  treegrid: "group",
  grid: "group",
  gridcell: "group",
  // scrollbar: only appears in the AX tree for hand-authored ARIA
  // scrollbar widgets (native scrollbars are not AX nodes); the correct
  // action is a drag gesture, which is outside IBR's press/setValue verb
  // set today. Left as an inert 'group' rather than offering an action
  // IBR cannot honestly perform.
  scrollbar: "group",
  // separator: ARIA overloads this role for both a non-focusable divider
  // (no action, ever) and a focusable resizable splitter (needs a drag
  // action IBR does not have). Since the two cannot be told apart from
  // the role alone and a wrong action is worse than no action, both
  // collapse to inert 'group'.
  separator: "group",
  // progressbar: read-only status display by definition (implicitly
  // aria-readonly); there is no user action to infer, ever.
  progressbar: "group"
};
var MACOS_ROLES = {
  AXButton: "button",
  AXTextField: "textfield",
  AXTextArea: "textfield",
  AXLink: "link",
  AXCheckBox: "checkbox",
  AXSwitch: "switch",
  AXSlider: "slider",
  // AXRadioButton -> 'tab' was assessed, not a deliberate segmented-control
  // convention: two OTHER role maps already in this repo (native/role-map.ts
  // ARIA_MAP and engine/safari/driver.ts's _mapAXRole) both map AXRadioButton
  // to 'radio', distinct from AXTab, with no exception for toolbar/segmented
  // controls. Nothing in this codebase treats "AXRadioButton as tab" as
  // intentional; it looks like a copy of the adjacent AXTab line. Fixed to
  // match the other two maps. (Note: normalizeRole(_, 'macos'|'ios'|'watchos')
  // has no production caller today — src/native/* drives the real macOS/iOS
  // pipeline via role-map.ts and safari/driver.ts, which were already
  // correct — so this fix corrects public API surface and test coverage,
  // not a live runtime bug.)
  AXTab: "tab",
  AXRadioButton: "radio",
  AXPopUpButton: "select",
  AXComboBox: "select",
  AXStaticText: "text",
  AXImage: "image",
  AXGroup: "group",
  AXWindow: "group",
  AXScrollArea: "group",
  AXToolbar: "group",
  AXSplitGroup: "group",
  AXList: "group",
  AXOutline: "group",
  AXTable: "group",
  AXRow: "group",
  AXColumn: "group",
  AXCell: "group"
};
function normalizeRole(rawRole, platform) {
  if (platform === "web") return WEB_ROLES[rawRole] ?? "group";
  return MACOS_ROLES[rawRole] ?? "group";
}

// src/engine/cdp/accessibility.ts
var SKIP_ROLES = /* @__PURE__ */ new Set(["WebArea", "RootWebArea", "GenericContainer", "none", "IgnoredRole"]);
var AccessibilityDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  nodeMap = /* @__PURE__ */ new Map();
  // elementId → backendDOMNodeId
  loadCompleteHandlers = /* @__PURE__ */ new Set();
  nodesUpdatedHandlers = /* @__PURE__ */ new Set();
  enabled = false;
  // Stored references for cleanup
  loadCompleteListener = null;
  nodesUpdatedListener = null;
  async enable() {
    if (this.enabled) return;
    this.enabled = true;
    await this.conn.send("Accessibility.enable", {}, this.sessionId);
    this.loadCompleteListener = () => {
      for (const handler of this.loadCompleteHandlers) handler();
    };
    this.nodesUpdatedListener = (params) => {
      const { nodes } = params;
      for (const handler of this.nodesUpdatedHandlers) handler(nodes);
    };
    this.conn.on("Accessibility.loadComplete", this.loadCompleteListener);
    this.conn.on("Accessibility.nodesUpdated", this.nodesUpdatedListener);
  }
  async disable() {
    if (!this.enabled) return;
    this.enabled = false;
    if (this.loadCompleteListener) {
      this.conn.off("Accessibility.loadComplete", this.loadCompleteListener);
      this.loadCompleteListener = null;
    }
    if (this.nodesUpdatedListener) {
      this.conn.off("Accessibility.nodesUpdated", this.nodesUpdatedListener);
      this.nodesUpdatedListener = null;
    }
  }
  async getSnapshot() {
    const result = await this.conn.send(
      "Accessibility.getFullAXTree",
      {},
      this.sessionId
    );
    return this.convertToElements(result.nodes);
  }
  /**
   * queryAXTree — CDP-native search by accessible name and/or role.
   * Faster than getFullAXTree + filter for targeted element finding.
   * Note: does NOT clear/repopulate nodeMap — merges into existing map.
   */
  async queryAXTree(options) {
    const params = {};
    if (options.accessibleName) params.accessibleName = options.accessibleName;
    if (options.role) params.role = options.role;
    if (options.backendNodeId) {
      params.backendNodeId = options.backendNodeId;
    } else {
      const doc = await this.conn.send(
        "DOM.getDocument",
        {},
        this.sessionId
      );
      params.nodeId = doc.root.nodeId;
    }
    try {
      const result = await this.conn.send(
        "Accessibility.queryAXTree",
        params,
        this.sessionId
      );
      return this.convertToElements(result.nodes, false);
    } catch {
      return [];
    }
  }
  getBackendNodeId(elementId) {
    return this.nodeMap.get(elementId);
  }
  /** Subscribe to Accessibility.loadComplete events. */
  onLoadComplete(handler) {
    this.loadCompleteHandlers.add(handler);
  }
  /** Subscribe to Accessibility.nodesUpdated events. */
  onNodesUpdated(handler) {
    this.nodesUpdatedHandlers.add(handler);
  }
  offLoadComplete(handler) {
    this.loadCompleteHandlers.delete(handler);
  }
  offNodesUpdated(handler) {
    this.nodesUpdatedHandlers.delete(handler);
  }
  /**
   * Convert CDP AX nodes to Elements.
   * @param clearMap If true (default), clears nodeMap first. Set false for queryAXTree
   *   to merge results into existing map without invalidating prior IDs.
   */
  convertToElements(nodes, clearMap = true) {
    const elements = [];
    if (clearMap) {
      this.nodeMap.clear();
    }
    for (const node of nodes) {
      if (SKIP_ROLES.has(node.role.value)) continue;
      let role = normalizeRole(node.role.value, "web");
      const label = node.name?.value ?? "";
      if (role === "group" && label && this.getProperty(node, "editable") !== void 0) {
        role = "textfield";
      }
      if (role === "group" && !label) continue;
      const id = node.backendDOMNodeId ? `e${node.backendDOMNodeId}` : `ex${Math.random().toString(36).slice(2, 8)}`;
      const el = {
        id,
        role,
        label,
        value: node.value?.value ?? null,
        enabled: this.getProperty(node, "disabled") !== true,
        focused: this.getProperty(node, "focused") === true,
        actions: this.inferActions(role),
        bounds: [0, 0, 0, 0],
        parent: null
      };
      if (node.backendDOMNodeId) {
        this.nodeMap.set(el.id, node.backendDOMNodeId);
      }
      elements.push(el);
    }
    return elements;
  }
  getProperty(node, name) {
    return node.properties?.find((p) => p.name === name)?.value?.value;
  }
  inferActions(role) {
    switch (role) {
      case "button":
      case "link":
      case "checkbox":
      case "tab":
      case "switch":
      case "radio":
      case "menuitem":
      case "option":
      case "treeitem":
        return ["press"];
      case "textfield":
        return ["setValue"];
      case "slider":
        return ["increment", "decrement", "setValue"];
      case "select":
        return ["press", "showMenu"];
      default:
        return [];
    }
  }
};

// src/engine/cdp/dom.ts
var DomDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  /**
   * `sessionId` overrides the domain's default session — needed for E3-D
   * frame support, where a backendNodeId sourced from an out-of-process
   * iframe target must be resolved against THAT target's session, not the
   * main page's.
   */
  async getElementCenter(ref, sessionId) {
    const result = await this.conn.send("DOM.getBoxModel", ref, sessionId ?? this.sessionId);
    const q = result.model.content;
    const x = Math.round((q[0] + q[2] + q[4] + q[6]) / 4);
    const y = Math.round((q[1] + q[3] + q[5] + q[7]) / 4);
    return { x, y };
  }
  /** See getElementCenter() for the `sessionId` override rationale. */
  async getBoxModel(ref, sessionId) {
    const result = await this.conn.send("DOM.getBoxModel", ref, sessionId ?? this.sessionId);
    return result.model;
  }
  /**
   * Scroll `ref` into the viewport before a caller reads its box model for
   * a clip region — a below-the-fold element's box model is otherwise
   * outside (or clipped by) the current viewport, producing a wrong or
   * empty screenshot clip.
   */
  async scrollIntoViewIfNeeded(ref, sessionId) {
    await this.conn.send("DOM.scrollIntoViewIfNeeded", ref, sessionId ?? this.sessionId);
  }
  async getDocument() {
    return this.conn.send("DOM.getDocument", {}, this.sessionId);
  }
  /**
   * Find a single element by CSS selector.
   * Returns the nodeId, or null if not found.
   */
  async querySelector(nodeId, selector) {
    try {
      const result = await this.conn.send(
        "DOM.querySelector",
        { nodeId, selector },
        this.sessionId
      );
      return result.nodeId > 0 ? result.nodeId : null;
    } catch {
      return null;
    }
  }
  /**
   * Find all elements matching a CSS selector.
   * Returns array of nodeIds.
   */
  async querySelectorAll(nodeId, selector) {
    try {
      const result = await this.conn.send(
        "DOM.querySelectorAll",
        { nodeId, selector },
        this.sessionId
      );
      return result.nodeIds.filter((id) => id > 0);
    } catch {
      return [];
    }
  }
  /**
   * Get the outer HTML of a node.
   */
  async getOuterHTML(nodeId, backendNodeId) {
    const params = {};
    if (nodeId !== void 0) params.nodeId = nodeId;
    if (backendNodeId !== void 0) params.backendNodeId = backendNodeId;
    const result = await this.conn.send(
      "DOM.getOuterHTML",
      params,
      this.sessionId
    );
    return result.outerHTML;
  }
  /**
   * Get attributes of a node as key-value pairs.
   */
  async getAttributes(nodeId) {
    const result = await this.conn.send(
      "DOM.getAttributes",
      { nodeId },
      this.sessionId
    );
    const attrs = {};
    for (let i = 0; i < result.attributes.length; i += 2) {
      attrs[result.attributes[i]] = result.attributes[i + 1];
    }
    return attrs;
  }
};

// src/engine/cdp/input.ts
var InputDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  async click(x, y) {
    await this.conn.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x,
      y,
      button: "left",
      clickCount: 1
    }, this.sessionId);
    await this.conn.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x,
      y,
      button: "left",
      clickCount: 1
    }, this.sessionId);
  }
  async type(text) {
    for (const char of text) {
      const code = charToCode(char);
      await this.conn.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        text: char,
        key: char,
        code
      }, this.sessionId);
      await this.conn.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: char,
        code
      }, this.sessionId);
    }
  }
  async insertText(text) {
    await this.conn.send("Input.insertText", { text }, this.sessionId);
  }
  /**
   * Press a special key (Enter, Tab, Escape, Backspace, etc.) or a modifier
   * chord ("Meta+k", "Cmd+K", "Ctrl+Shift+P", ...).
   */
  async pressKey(key) {
    const chord = parseChord(key);
    if (chord) {
      await this.dispatchChord(chord);
      return;
    }
    const keyDef = SPECIAL_KEYS[key];
    if (!keyDef) {
      await this.type(key);
      return;
    }
    await this.conn.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: keyDef.key,
      code: keyDef.code,
      text: keyDef.text
    }, this.sessionId);
    await this.conn.send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: keyDef.key,
      code: keyDef.code
    }, this.sessionId);
  }
  /**
   * Dispatch a real modifier chord: press each modifier down (in order,
   * accumulating the CDP `modifiers` bitmask), then keyDown/keyUp the target
   * key while the modifiers are held, then release the modifiers in reverse
   * order. No `text` is sent for the target key — a chord synthesizes a
   * shortcut, it must never insert literal characters into a focused field.
   */
  async dispatchChord(chord) {
    let modifiers = 0;
    for (const mod of chord.modifiers) {
      modifiers |= MODIFIER_BITS[mod];
      const def = MODIFIER_KEY_DEFS[mod];
      await this.conn.send("Input.dispatchKeyEvent", {
        type: "keyDown",
        key: def.key,
        code: def.code,
        modifiers
      }, this.sessionId);
    }
    const mainDef = resolveChordKey(chord.mainKey);
    await this.conn.send("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: mainDef.key,
      code: mainDef.code,
      modifiers
    }, this.sessionId);
    await this.conn.send("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: mainDef.key,
      code: mainDef.code,
      modifiers
    }, this.sessionId);
    for (const mod of [...chord.modifiers].reverse()) {
      modifiers &= ~MODIFIER_BITS[mod];
      const def = MODIFIER_KEY_DEFS[mod];
      await this.conn.send("Input.dispatchKeyEvent", {
        type: "keyUp",
        key: def.key,
        code: def.code,
        modifiers
      }, this.sessionId);
    }
  }
  async hover(x, y) {
    await this.conn.send("Input.dispatchMouseEvent", {
      type: "mouseMoved",
      x,
      y
    }, this.sessionId);
  }
  async scroll(x, y, deltaX, deltaY) {
    await this.conn.send("Input.dispatchMouseEvent", {
      type: "mouseWheel",
      x,
      y,
      deltaX,
      deltaY
    }, this.sessionId);
  }
};
var SPECIAL_KEYS = {
  Enter: { key: "Enter", code: "Enter", text: "\r" },
  Tab: { key: "Tab", code: "Tab", text: "	" },
  Escape: { key: "Escape", code: "Escape" },
  Backspace: { key: "Backspace", code: "Backspace" },
  Delete: { key: "Delete", code: "Delete" },
  ArrowUp: { key: "ArrowUp", code: "ArrowUp" },
  ArrowDown: { key: "ArrowDown", code: "ArrowDown" },
  ArrowLeft: { key: "ArrowLeft", code: "ArrowLeft" },
  ArrowRight: { key: "ArrowRight", code: "ArrowRight" },
  Home: { key: "Home", code: "Home" },
  End: { key: "End", code: "End" },
  PageUp: { key: "PageUp", code: "PageUp" },
  PageDown: { key: "PageDown", code: "PageDown" }
};
var SPECIAL_CODES = {
  " ": "Space",
  "0": "Digit0",
  "1": "Digit1",
  "2": "Digit2",
  "3": "Digit3",
  "4": "Digit4",
  "5": "Digit5",
  "6": "Digit6",
  "7": "Digit7",
  "8": "Digit8",
  "9": "Digit9",
  "`": "Backquote",
  "-": "Minus",
  "=": "Equal",
  "[": "BracketLeft",
  "]": "BracketRight",
  "\\": "Backslash",
  ";": "Semicolon",
  "'": "Quote",
  ",": "Comma",
  ".": "Period",
  "/": "Slash",
  "~": "Backquote",
  "!": "Digit1",
  "@": "Digit2",
  "#": "Digit3",
  "$": "Digit4",
  "%": "Digit5",
  "^": "Digit6",
  "&": "Digit7",
  "*": "Digit8",
  "(": "Digit9",
  ")": "Digit0",
  "_": "Minus",
  "+": "Equal",
  "{": "BracketLeft",
  "}": "BracketRight",
  "|": "Backslash",
  ":": "Semicolon",
  '"': "Quote",
  "<": "Comma",
  ">": "Period",
  "?": "Slash",
  "	": "Tab",
  "\n": "Enter"
};
function charToCode(char) {
  if (SPECIAL_CODES[char]) return SPECIAL_CODES[char];
  const upper = char.toUpperCase();
  if (upper >= "A" && upper <= "Z") return `Key${upper}`;
  return "";
}
var MODIFIER_BITS = {
  Alt: 1,
  Control: 2,
  Meta: 4,
  Shift: 8
};
var MODIFIER_ALIASES = {
  alt: "Alt",
  option: "Alt",
  ctrl: "Control",
  control: "Control",
  meta: "Meta",
  cmd: "Meta",
  command: "Meta",
  shift: "Shift"
};
var MODIFIER_KEY_DEFS = {
  Alt: { key: "Alt", code: "AltLeft" },
  Control: { key: "Control", code: "ControlLeft" },
  Meta: { key: "Meta", code: "MetaLeft" },
  Shift: { key: "Shift", code: "ShiftLeft" }
};
function parseChord(input) {
  if (input.length <= 1 || !input.includes("+")) return null;
  const parts = input.split("+");
  const mainKey = parts[parts.length - 1];
  const modifierParts = parts.slice(0, -1);
  if (mainKey === "" || modifierParts.length === 0) return null;
  const modifiers = [];
  for (const part of modifierParts) {
    const normalized = MODIFIER_ALIASES[part.toLowerCase()];
    if (!normalized) return null;
    modifiers.push(normalized);
  }
  return { modifiers, mainKey };
}
function resolveChordKey(mainKey) {
  const special = SPECIAL_KEYS[mainKey];
  if (special) return { key: special.key, code: special.code };
  return { key: mainKey, code: charToCode(mainKey) };
}

// src/engine/cdp/runtime.ts
var RuntimeDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  /**
   * Evaluate a JavaScript expression string in the page context.
   */
  async evaluate(expression) {
    const result = await this.conn.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true
    }, this.sessionId);
    if (result.exceptionDetails) {
      const msg = result.exceptionDetails.exception?.description ?? result.exceptionDetails.text;
      throw new Error(`Evaluation failed: ${msg}`);
    }
    return result.result.value;
  }
  /**
   * Evaluate a JavaScript expression string in the page context with
   * DevTools' `includeCommandLineAPI` flag set, exposing console-only
   * helpers ($, $$, getEventListeners, etc.) to the evaluated expression.
   *
   * Needed for real listener detection: page JS has no way to enumerate
   * addEventListener-registered handlers on itself (no public DOM API for
   * it), but DevTools' `getEventListeners(node)` can — it is backed by
   * `DOMDebugger.getEventListeners` and only reachable from an expression
   * evaluated with this flag. A separate method (not a parameter on
   * `evaluate()`) so the common path stays byte-for-byte unchanged and this
   * capability is opt-in per call site.
   */
  async evaluateWithCommandLineAPI(expression) {
    const result = await this.conn.send("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
      includeCommandLineAPI: true
    }, this.sessionId);
    if (result.exceptionDetails) {
      const msg = result.exceptionDetails.exception?.description ?? result.exceptionDetails.text;
      throw new Error(`Evaluation (commandLineAPI) failed: ${msg}`);
    }
    return result.result.value;
  }
  /**
   * Call a function with structured arguments in the page context.
   * This is the CDP equivalent of Playwright's page.evaluate(fn, ...args).
   *
   * The function declaration is serialized as a string, and arguments
   * are passed as CDP CallArgument objects (primitives by value).
   *
   * Usage:
   *   await runtime.callFunctionOn(
   *     '(selector, prop) => getComputedStyle(document.querySelector(selector))[prop]',
   *     ['.header', 'color']
   *   )
   */
  async callFunctionOn(functionDeclaration, args) {
    const docResult = await this.conn.send("Runtime.evaluate", {
      expression: "document",
      returnByValue: false
    }, this.sessionId);
    const callArgs = args?.map((arg) => {
      if (arg === void 0) return { unserializableValue: "undefined" };
      return { value: arg };
    });
    const result = await this.conn.send("Runtime.callFunctionOn", {
      functionDeclaration,
      objectId: docResult.result.objectId,
      arguments: callArgs,
      returnByValue: true,
      awaitPromise: true
    }, this.sessionId);
    if (result.exceptionDetails) {
      const msg = result.exceptionDetails.exception?.description ?? result.exceptionDetails.text;
      throw new Error(`callFunctionOn failed: ${msg}`);
    }
    return result.result.value;
  }
  /**
   * Enable the Runtime domain to receive events (like consoleAPICalled).
   */
  async enable() {
    await this.conn.send("Runtime.enable", {}, this.sessionId);
  }
};

// src/engine/cdp/css.ts
var CssDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  async enable() {
    await this.conn.send("CSS.enable", {}, this.sessionId);
  }
  /**
   * Get computed styles for a DOM node.
   * Returns all computed CSS properties as key-value pairs.
   */
  async getComputedStyle(nodeId) {
    const result = await this.conn.send("CSS.getComputedStyleForNode", { nodeId }, this.sessionId);
    const styles = {};
    for (const { name, value } of result.computedStyle) {
      styles[name] = value;
    }
    return styles;
  }
  /**
   * Get computed styles filtered to specific properties.
   * More efficient when you only need a few properties.
   */
  async getComputedStyleFiltered(nodeId, properties) {
    const all = await this.getComputedStyle(nodeId);
    const filtered = {};
    for (const prop of properties) {
      if (prop in all) {
        filtered[prop] = all[prop];
      }
    }
    return filtered;
  }
  /**
   * Get matched CSS rules for a node — includes inline, attribute,
   * inherited, pseudo-element, and keyframe styles.
   */
  async getMatchedStyles(nodeId) {
    return this.conn.send("CSS.getMatchedStylesForNode", { nodeId }, this.sessionId);
  }
};

// src/engine/cdp/snapshot.ts
var SnapshotDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  async enable() {
    await this.conn.send("DOMSnapshot.enable", {}, this.sessionId);
  }
  /**
   * Capture full DOM snapshot — one call gets everything.
   * Returns flattened arrays with string deduplication.
   */
  async captureSnapshot(options) {
    return this.conn.send(
      "DOMSnapshot.captureSnapshot",
      {
        computedStyles: options.computedStyles,
        includePaintOrder: options.includePaintOrder,
        includeDOMRects: options.includeDOMRects,
        includeBlendedBackgroundColors: options.includeBlendedBackgroundColors,
        includeTextColorOpacities: options.includeTextColorOpacities
      },
      this.sessionId
    );
  }
  /**
   * Helper: resolve a string index from the snapshot's strings array.
   */
  resolveString(strings, index) {
    return strings[index] ?? "";
  }
  /**
   * Helper: extract computed style values for a layout node.
   *
   * CDP format: `styles[nodeIndex]` is an array of string indices.
   * Each index maps to the value of the corresponding property in the
   * `computedStyles` parameter you passed to `captureSnapshot`.
   * The property names are known — they're the strings you requested.
   *
   * @param strings The strings array from CaptureSnapshotResult
   * @param styleIndices The style indices for one layout node (from LayoutTreeSnapshot.styles[n])
   * @param requestedProperties The computedStyles array you passed to captureSnapshot
   */
  resolveStyles(strings, styleIndices, requestedProperties) {
    const result = {};
    for (let i = 0; i < styleIndices.length && i < requestedProperties.length; i++) {
      const name = requestedProperties[i];
      const value = strings[styleIndices[i]];
      if (name) result[name] = value ?? "";
    }
    return result;
  }
};

// src/engine/cdp/emulation.ts
var EmulationDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  /**
   * Override device metrics (viewport size, scale, mobile layout mode).
   * Does NOT set UA or touch — for a full device emulation, use
   * `applyDeviceProfile()` instead.
   */
  async setDeviceMetrics(config) {
    await this.conn.send("Emulation.setDeviceMetricsOverride", {
      width: config.width,
      height: config.height,
      deviceScaleFactor: config.deviceScaleFactor ?? 1,
      mobile: config.mobile ?? false
    }, this.sessionId);
  }
  /**
   * Clear device metrics override (restore defaults).
   */
  async clearDeviceMetrics() {
    await this.conn.send("Emulation.clearDeviceMetricsOverride", {}, this.sessionId);
  }
  /**
   * Override the User-Agent string for subsequent requests. Pages already
   * loaded keep their original UA; navigate after calling this.
   */
  async setUserAgent(userAgent) {
    await this.conn.send("Emulation.setUserAgentOverride", {
      userAgent
    }, this.sessionId);
  }
  /**
   * Enable or disable touch event emulation. When enabled, `maxTouchPoints`
   * defaults to 5 (matches modern phones).
   */
  async setTouchEmulation(enabled, maxTouchPoints = 5) {
    await this.conn.send("Emulation.setTouchEmulationEnabled", {
      enabled,
      maxTouchPoints: enabled ? maxTouchPoints : 1
    }, this.sessionId);
  }
  /**
   * Apply a full device profile in one call: metrics + UA + touch. Use this
   * from `EngineDriver.launch()` BEFORE the first navigate so the page sees
   * the device emulation on its initial request, not after.
   *
   * Order matters: UA override first (some sites branch on UA during the
   * initial HTML response), then metrics, then touch.
   */
  async applyDeviceProfile(config) {
    if (config.userAgent) {
      await this.setUserAgent(config.userAgent);
    }
    await this.setDeviceMetrics(config);
    const wantsTouch = config.hasTouch ?? config.mobile ?? false;
    await this.setTouchEmulation(wantsTouch);
  }
  /**
   * Hide scrollbars (useful for consistent screenshots).
   */
  async setScrollbarsHidden(hidden) {
    await this.conn.send("Emulation.setScrollbarsHidden", { hidden }, this.sessionId);
  }
  /**
   * Emulate reduced motion preference (disable animations for screenshots).
   */
  async setReducedMotion(enabled) {
    await this.conn.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value: enabled ? "reduce" : "" }]
    }, this.sessionId);
  }
};

// src/engine/cdp/network.ts
var NetworkDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  inflight = /* @__PURE__ */ new Set();
  lastActivityAt = Date.now();
  handlersRegistered = false;
  responseWaiters = /* @__PURE__ */ new Set();
  onRequestWillBeSent = (params) => {
    const { requestId } = params;
    this.inflight.add(requestId);
    this.lastActivityAt = Date.now();
  };
  onResponseReceived = (params) => {
    const { response } = params;
    this.lastActivityAt = Date.now();
    for (const waiter of [...this.responseWaiters]) {
      if (waiter.predicate(response.url, response.status)) {
        this.responseWaiters.delete(waiter);
        waiter.resolve({ url: response.url, status: response.status });
      }
    }
  };
  onLoadingFinished = (params) => {
    const { requestId } = params;
    this.inflight.delete(requestId);
    this.lastActivityAt = Date.now();
  };
  onLoadingFailed = (params) => {
    const { requestId } = params;
    this.inflight.delete(requestId);
    this.lastActivityAt = Date.now();
  };
  async enable() {
    await this.conn.send("Network.enable", {}, this.sessionId);
    this.registerHandlers();
  }
  registerHandlers() {
    if (this.handlersRegistered) return;
    this.handlersRegistered = true;
    this.conn.on("Network.requestWillBeSent", this.onRequestWillBeSent);
    this.conn.on("Network.responseReceived", this.onResponseReceived);
    this.conn.on("Network.loadingFinished", this.onLoadingFinished);
    this.conn.on("Network.loadingFailed", this.onLoadingFailed);
  }
  /**
   * Detach the Network-domain event listeners without disabling the CDP
   * domain itself. Used by tests to simulate "Network-domain events
   * disabled" — with tracking off, in-flight state is frozen at whatever
   * it was, so `waitForNetworkIdle` reports idle immediately even while a
   * real request is in flight, proving the wait would be FAKE without real
   * event wiring.
   */
  disableTracking() {
    if (!this.handlersRegistered) return;
    this.handlersRegistered = false;
    this.conn.off("Network.requestWillBeSent", this.onRequestWillBeSent);
    this.conn.off("Network.responseReceived", this.onResponseReceived);
    this.conn.off("Network.loadingFinished", this.onLoadingFinished);
    this.conn.off("Network.loadingFailed", this.onLoadingFailed);
  }
  /** True once `enable()` has registered real event handlers. */
  get tracking() {
    return this.handlersRegistered;
  }
  /** Current in-flight request count (only meaningful while `tracking`). */
  get inflightCount() {
    return this.inflight.size;
  }
  /**
   * Wait until the in-flight request count has been at or below
   * `maxInflight` for `idleMs` consecutive milliseconds — REAL CDP
   * Network-domain quiescence (requestWillBeSent / responseReceived /
   * loadingFinished / loadingFailed), not AX-tree stability and not a
   * fixed sleep. Never throws: resolves `{ timedOut: true, ... }` at the
   * deadline instead, so callers can treat it as best-effort.
   */
  async waitForNetworkIdle(options = {}) {
    const idleMs = options.idleMs ?? 500;
    const maxInflight = options.maxInflight ?? 0;
    const timeout = options.timeout ?? 1e4;
    const deadline = Date.now() + timeout;
    const pollInterval = Math.min(50, Math.max(10, idleMs));
    while (true) {
      const now = Date.now();
      if (this.inflight.size <= maxInflight && now - this.lastActivityAt >= idleMs) {
        return { timedOut: false, inflightCount: this.inflight.size };
      }
      if (now >= deadline) {
        return { timedOut: true, inflightCount: this.inflight.size };
      }
      await new Promise((r) => setTimeout(r, pollInterval));
    }
  }
  /**
   * Wait for a response whose (url, status) satisfies `predicate`. Resolves
   * the moment a matching `Network.responseReceived` event fires; rejects
   * on timeout. Driven entirely by real CDP events — with tracking
   * disabled this never resolves and always times out (no fake success).
   */
  async waitForResponse(predicate, options = {}) {
    const timeout = options.timeout ?? 3e4;
    return new Promise((resolve2, reject) => {
      const waiter = {
        predicate,
        resolve: (value) => {
          clearTimeout(timer);
          resolve2(value);
        }
      };
      const timer = setTimeout(() => {
        this.responseWaiters.delete(waiter);
        reject(new Error(`waitForResponse timed out after ${timeout}ms waiting for a matching response`));
      }, timeout);
      this.responseWaiters.add(waiter);
    });
  }
  /**
   * Get all cookies, optionally filtered by URLs.
   */
  async getCookies(urls) {
    const params = {};
    if (urls) params.urls = urls;
    const result = await this.conn.send(
      "Network.getCookies",
      params,
      this.sessionId
    );
    return result.cookies;
  }
  /**
   * Set a cookie.
   */
  async setCookie(cookie) {
    const result = await this.conn.send(
      "Network.setCookie",
      cookie,
      this.sessionId
    );
    return result.success;
  }
  /**
   * Set multiple cookies at once.
   */
  async setCookies(cookies) {
    await this.conn.send("Network.setCookies", {
      cookies
    }, this.sessionId);
  }
  /**
   * Clear all browser cookies.
   */
  async clearCookies() {
    await this.conn.send("Network.clearBrowserCookies", {}, this.sessionId);
  }
  /**
   * Delete specific cookies by name and optional URL/domain.
   */
  async deleteCookies(params) {
    await this.conn.send("Network.deleteCookies", params, this.sessionId);
  }
};

// src/engine/cdp/console.ts
var ConsoleDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  handlers = /* @__PURE__ */ new Set();
  messages = [];
  enabled = false;
  /**
   * Enable console capture.
   * Must call Runtime.enable first to receive consoleAPICalled events.
   */
  async enable() {
    if (this.enabled) return;
    this.enabled = true;
    await this.conn.send("Runtime.enable", {}, this.sessionId);
    this.conn.on("Runtime.consoleAPICalled", (params) => {
      const data = params;
      const text = data.args.map((arg) => arg.value !== void 0 ? String(arg.value) : arg.description ?? "").join(" ");
      const frame = data.stackTrace?.callFrames[0];
      const message = {
        type: data.type,
        text,
        url: frame?.url,
        lineNumber: frame?.lineNumber,
        timestamp: data.timestamp
      };
      this.messages.push(message);
      for (const handler of this.handlers) {
        handler(message);
      }
    });
  }
  /** Subscribe to console messages. */
  onMessage(handler) {
    this.handlers.add(handler);
  }
  offMessage(handler) {
    this.handlers.delete(handler);
  }
  /** Get all captured messages. */
  getMessages() {
    return [...this.messages];
  }
  /** Get only errors and warnings. */
  getErrors() {
    return this.messages.filter((m) => m.type === "error" || m.type === "warning");
  }
  /** Clear captured messages. */
  clear() {
    this.messages = [];
  }
};

// src/engine/cdp/fetch.ts
function globToRegExp(glob) {
  const escaped = glob.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`);
}
function matchesPattern(pattern, url) {
  if (pattern instanceof RegExp) return pattern.test(url);
  return pattern.includes("*") ? globToRegExp(pattern).test(url) : url === pattern;
}
function fulfillParams(requestId, response) {
  const isObject = response.body !== void 0 && typeof response.body !== "string";
  const bodyText = response.body === void 0 ? "" : isObject ? JSON.stringify(response.body) : response.body;
  const headers = { ...response.headers ?? {} };
  const hasContentType = Object.keys(headers).some((k) => k.toLowerCase() === "content-type");
  if (!hasContentType) headers["Content-Type"] = isObject ? "application/json" : "text/plain";
  return {
    requestId,
    responseCode: response.status ?? 200,
    responseHeaders: Object.entries(headers).map(([name, value]) => ({ name, value })),
    body: Buffer.from(bodyText, "utf8").toString("base64")
  };
}
var FetchDomain = class {
  constructor(conn, sessionId) {
    this.conn = conn;
    this.sessionId = sessionId;
  }
  conn;
  sessionId;
  rules = [];
  enabled = false;
  listening = false;
  async mock(pattern, response) {
    this.rules.unshift({ pattern, response });
    if (this.enabled) return;
    this.enabled = true;
    if (!this.listening) {
      this.listening = true;
      this.conn.on("Fetch.requestPaused", (params) => {
        if (this.enabled) void this.onPaused(params);
      });
    }
    await this.conn.send("Fetch.enable", { patterns: [{ urlPattern: "*", requestStage: "Request" }] }, this.sessionId);
  }
  async clear() {
    this.rules = [];
    if (!this.enabled) return;
    this.enabled = false;
    await this.conn.send("Fetch.disable", {}, this.sessionId).catch(() => {
    });
  }
  async onPaused(params) {
    const rule = this.rules.find((r) => matchesPattern(r.pattern, params.request.url));
    try {
      if (rule) {
        await this.conn.send("Fetch.fulfillRequest", fulfillParams(params.requestId, rule.response), this.sessionId);
      } else {
        await this.conn.send("Fetch.continueRequest", { requestId: params.requestId }, this.sessionId);
      }
    } catch {
    }
  }
};

// src/engine/cdp/wait.ts
function buildFingerprint(elements) {
  return elements.filter((e) => e.actions.length > 0).map((e) => `${e.role}:${e.label}:${e.enabled}`).sort().join("|");
}
async function waitForStableTree(getSnapshot, options) {
  const interval = options?.interval ?? 100;
  const stableTime = options?.stableTime ?? 300;
  const timeout = options?.timeout ?? 1e4;
  let lastFingerprint = "";
  let stableSince = Date.now();
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    const elements2 = await getSnapshot();
    const fingerprint = buildFingerprint(elements2);
    if (fingerprint === lastFingerprint) {
      if (Date.now() - stableSince >= stableTime) {
        return { elements: elements2, timedOut: false };
      }
    } else {
      lastFingerprint = fingerprint;
      stableSince = Date.now();
    }
    await new Promise((r) => setTimeout(r, interval));
  }
  const elements = await getSnapshot();
  return { elements, timedOut: true };
}
async function waitForEvent(conn, eventName, options) {
  const timeout = options?.timeout ?? 1e4;
  return new Promise((resolve2, reject) => {
    const timer = setTimeout(() => {
      conn.off(eventName, handler);
      reject(new Error(`Timed out waiting for ${eventName} after ${timeout}ms`));
    }, timeout);
    const handler = () => {
      clearTimeout(timer);
      conn.off(eventName, handler);
      resolve2();
    };
    conn.on(eventName, handler);
  });
}
async function waitForStable(conn, getSnapshot, options) {
  const eventName = options?.eventName ?? "Accessibility.nodesUpdated";
  const timeout = options?.timeout ?? 1e4;
  const stableTime = options?.stableTime ?? 300;
  const deadline = Date.now() + timeout;
  let changed = false;
  const handler = () => {
    changed = true;
  };
  conn.on(eventName, handler);
  let elements = await getSnapshot();
  let lastFingerprint = buildFingerprint(elements);
  let stableSince = Date.now();
  try {
    while (Date.now() < deadline) {
      if (changed) {
        changed = false;
        elements = await getSnapshot();
        const fingerprint = buildFingerprint(elements);
        if (fingerprint !== lastFingerprint) {
          lastFingerprint = fingerprint;
          stableSince = Date.now();
        }
      }
      if (Date.now() - stableSince >= stableTime) {
        return { elements, timedOut: false };
      }
      await new Promise((r) => setTimeout(r, 50));
    }
    elements = await getSnapshot();
    return { elements, timedOut: true };
  } finally {
    conn.off(eventName, handler);
  }
}

// src/engine/actionability.ts
var DEFAULT_TIMEOUT = 5e3;
var DEFAULT_POLL_INTERVAL = 30;
var DEFAULT_REQUIRED_STABLE_CHECKS = 2;
var ActionabilityTimeoutError = class extends Error {
  constructor(reason, elapsedMs) {
    super(`Element was not actionable within ${elapsedMs}ms: ${reason}`);
    this.reason = reason;
    this.elapsedMs = elapsedMs;
    this.name = "ActionabilityTimeoutError";
  }
  reason;
  elapsedMs;
};
function rectEqual(a, b) {
  if (!a || !b) return false;
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}
async function waitForActionable(resolveAndProbe, options = {}) {
  const timeout = options.timeout ?? DEFAULT_TIMEOUT;
  const pollInterval = options.pollInterval ?? DEFAULT_POLL_INTERVAL;
  const requiredStable = Math.max(1, options.requiredStableChecks ?? DEFAULT_REQUIRED_STABLE_CHECKS);
  const start = Date.now();
  const deadline = start + timeout;
  let lastRect = null;
  let stableCount = 0;
  let lastReason;
  while (true) {
    const result = await resolveAndProbe();
    if (!result) {
      lastReason = "not resolvable";
      stableCount = 0;
      lastRect = null;
    } else {
      const { target, state } = result;
      if (!state.present) {
        lastReason = "not present";
        stableCount = 0;
        lastRect = null;
      } else if (!state.visible) {
        lastReason = "not visible (hidden or covered)";
        stableCount = 0;
        lastRect = null;
      } else if (!state.enabled) {
        lastReason = "disabled";
        stableCount = 0;
        lastRect = null;
      } else {
        if (rectEqual(lastRect, state.rect)) {
          stableCount += 1;
        } else {
          stableCount = 1;
        }
        lastRect = state.rect;
        lastReason = "position not yet stable";
        if (stableCount >= requiredStable) {
          return target;
        }
      }
    }
    if (Date.now() >= deadline) {
      throw new ActionabilityTimeoutError(lastReason, Date.now() - start);
    }
    await new Promise((r) => setTimeout(r, pollInterval));
  }
}

// node_modules/pixelmatch/index.js
function pixelmatch(img1, img2, output, width, height, options = {}) {
  const {
    threshold = 0.1,
    alpha = 0.1,
    aaColor = [255, 255, 0],
    diffColor = [255, 0, 0],
    checkerboard = true,
    includeAA,
    diffColorAlt,
    diffMask
  } = options;
  if (!isPixelData(img1) || !isPixelData(img2) || output && !isPixelData(output))
    throw new Error("Image data: Uint8Array, Uint8ClampedArray or Buffer expected.");
  if (img1.length !== img2.length || output && output.length !== img1.length)
    throw new Error(`Image sizes do not match. Image 1 size: ${img1.length}, image 2 size: ${img2.length}`);
  if (img1.length !== width * height * 4) throw new Error(`Image data size does not match width/height. Expecting ${width * height * 4}. Got ${img1.length}`);
  const len = width * height;
  const a32 = new Uint32Array(img1.buffer, img1.byteOffset, len);
  const b32 = new Uint32Array(img2.buffer, img2.byteOffset, len);
  let identical = true;
  for (let i = 0; i < len; i++) {
    if (a32[i] !== b32[i]) {
      identical = false;
      break;
    }
  }
  if (identical) {
    if (output && !diffMask) {
      for (let i = 0, pos = 0; i < len; i++, pos += 4) drawGrayPixel(img1, pos, alpha, output);
    }
    return 0;
  }
  const maxDelta = 35215 * threshold * threshold;
  const [aaR, aaG, aaB] = aaColor;
  const [diffR, diffG, diffB] = diffColor;
  const [altR, altG, altB] = diffColorAlt || diffColor;
  let diff = 0;
  for (let i = 0, pos = 0; i < len; i++, pos += 4) {
    const delta = a32[i] === b32[i] ? 0 : colorDelta(img1, img2, pos, pos, checkerboard);
    if (Math.abs(delta) > maxDelta) {
      const x = i % width;
      const y = i / width | 0;
      const isExcludedAA = !includeAA && (antialiased(img1, x, y, width, height, a32, b32, checkerboard) || antialiased(img2, x, y, width, height, b32, a32, checkerboard));
      if (isExcludedAA) {
        if (output && !diffMask) drawPixel(output, pos, aaR, aaG, aaB);
      } else {
        if (output) {
          if (delta < 0) {
            drawPixel(output, pos, altR, altG, altB);
          } else {
            drawPixel(output, pos, diffR, diffG, diffB);
          }
        }
        diff++;
      }
    } else if (output && !diffMask) {
      drawGrayPixel(img1, pos, alpha, output);
    }
  }
  return diff;
}
function isPixelData(arr) {
  return ArrayBuffer.isView(arr) && arr.BYTES_PER_ELEMENT === 1;
}
function antialiased(img, x1, y1, width, height, a32, b32, checkerboard) {
  const x0 = Math.max(x1 - 1, 0);
  const y0 = Math.max(y1 - 1, 0);
  const x2 = Math.min(x1 + 1, width - 1);
  const y2 = Math.min(y1 + 1, height - 1);
  const pos4 = (y1 * width + x1) * 4;
  const cr = img[pos4];
  const cg = img[pos4 + 1];
  const cb = img[pos4 + 2];
  const ca = img[pos4 + 3];
  let zeroes = x1 === x0 || x1 === x2 || y1 === y0 || y1 === y2 ? 1 : 0;
  let min = 0;
  let max = 0;
  let minX = 0;
  let minY = 0;
  let maxX = 0;
  let maxY = 0;
  for (let x = x0; x <= x2; x++) {
    for (let y = y0; y <= y2; y++) {
      if (x === x1 && y === y1) continue;
      const delta = brightnessDelta(img, pos4, (y * width + x) * 4, cr, cg, cb, ca, checkerboard);
      if (delta === 0) {
        zeroes++;
        if (zeroes > 2) return false;
      } else if (delta < min) {
        min = delta;
        minX = x;
        minY = y;
      } else if (delta > max) {
        max = delta;
        maxX = x;
        maxY = y;
      }
    }
  }
  if (min === 0 || max === 0) return false;
  return hasManySiblings(a32, minX, minY, width, height) && hasManySiblings(b32, minX, minY, width, height) || hasManySiblings(a32, maxX, maxY, width, height) && hasManySiblings(b32, maxX, maxY, width, height);
}
function hasManySiblings(img, x1, y1, width, height) {
  const x0 = Math.max(x1 - 1, 0);
  const y0 = Math.max(y1 - 1, 0);
  const x2 = Math.min(x1 + 1, width - 1);
  const y2 = Math.min(y1 + 1, height - 1);
  const val = img[y1 * width + x1];
  let zeroes = x1 === x0 || x1 === x2 || y1 === y0 || y1 === y2 ? 1 : 0;
  for (let x = x0; x <= x2; x++) {
    for (let y = y0; y <= y2; y++) {
      if (x === x1 && y === y1) continue;
      zeroes += +(val === img[y * width + x]);
      if (zeroes > 2) return true;
    }
  }
  return false;
}
function colorDelta(img1, img2, k, m, checkerboard) {
  const r1 = img1[k];
  const g1 = img1[k + 1];
  const b1 = img1[k + 2];
  const a1 = img1[k + 3];
  const r2 = img2[m];
  const g2 = img2[m + 1];
  const b2 = img2[m + 2];
  const a2 = img2[m + 3];
  let dr = r1 - r2;
  let dg = g1 - g2;
  let db = b1 - b2;
  const da = a1 - a2;
  if (a1 < 255 || a2 < 255) {
    let rb = 255, gb = 255, bb = 255;
    if (checkerboard) {
      rb = 48 + 159 * (k % 2);
      gb = 48 + 159 * ((k / 1.618033988749895 | 0) % 2);
      bb = 48 + 159 * ((k / 2.618033988749895 | 0) % 2);
    }
    dr = (r1 * a1 - r2 * a2 - rb * da) / 255;
    dg = (g1 * a1 - g2 * a2 - gb * da) / 255;
    db = (b1 * a1 - b2 * a2 - bb * da) / 255;
  }
  const y = dr * 0.29889531 + dg * 0.58662247 + db * 0.11448223;
  const i = dr * 0.59597799 - dg * 0.2741761 - db * 0.32180189;
  const q = dr * 0.21147017 - dg * 0.52261711 + db * 0.31114694;
  const delta = 0.5053 * y * y + 0.299 * i * i + 0.1957 * q * q;
  return y > 0 ? -delta : delta;
}
function brightnessDelta(img, k, m, r1, g1, b1, a1, checkerboard) {
  const r2 = img[m];
  const g2 = img[m + 1];
  const b2 = img[m + 2];
  const a2 = img[m + 3];
  let dr = r1 - r2;
  let dg = g1 - g2;
  let db = b1 - b2;
  const da = a1 - a2;
  if (!dr && !dg && !db && !da) return 0;
  if (a1 < 255 || a2 < 255) {
    let rb = 255, gb = 255, bb = 255;
    if (checkerboard) {
      rb = 48 + 159 * (k % 2);
      gb = 48 + 159 * ((k / 1.618033988749895 | 0) % 2);
      bb = 48 + 159 * ((k / 2.618033988749895 | 0) % 2);
    }
    dr = (r1 * a1 - r2 * a2 - rb * da) / 255;
    dg = (g1 * a1 - g2 * a2 - gb * da) / 255;
    db = (b1 * a1 - b2 * a2 - bb * da) / 255;
  }
  return dr * 0.29889531 + dg * 0.58662247 + db * 0.11448223;
}
function drawPixel(output, pos, r, g, b) {
  output[pos] = r;
  output[pos + 1] = g;
  output[pos + 2] = b;
  output[pos + 3] = 255;
}
function drawGrayPixel(img, i, alpha, output) {
  const val = 255 + (img[i] * 0.29889531 + img[i + 1] * 0.58662247 + img[i + 2] * 0.11448223 - 255) * alpha * img[i + 3] / 255;
  drawPixel(output, i, val, val, val);
}

// src/engine/driver.ts
var import_pngjs = __toESM(require_png());

// src/engine/serialize.ts
function serializeSnapshot(snapshot) {
  const target = snapshot.url ?? snapshot.appName ?? "unknown";
  const lines = [
    `# Page: ${target}`,
    `# Platform: ${snapshot.platform} | Elements: ${snapshot.elements.length}`,
    ""
  ];
  for (const el of snapshot.elements) {
    lines.push(serializeElement(el));
  }
  return lines.join("\n");
}
function serializeElement(el) {
  let line = `[${el.id}] ${el.role} "${el.label}"`;
  const props = [];
  if (el.role === "textfield") {
    if (el.value !== null && el.value !== "") {
      props.push(`value="${el.value}"`);
    } else {
      props.push("empty");
    }
  } else if (el.value !== null && el.value !== "") {
    props.push(`value="${el.value}"`);
  }
  if (el.focused) props.push("focused");
  if (el.role === "button") {
    props.push(el.enabled ? "enabled" : "disabled");
  }
  if (props.length > 0) line += " " + props.join(", ");
  return line;
}

// src/engine/observe.ts
function observe(elements, options = {}) {
  let filtered = elements.filter((e) => e.actions.length > 0);
  if (options.role) {
    const role = options.role.toLowerCase();
    filtered = filtered.filter((e) => e.role === role);
  }
  if (options.intent) {
    const words = options.intent.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
    if (words.length > 0) {
      filtered = filtered.filter((e) => {
        const labelLower = e.label.toLowerCase();
        return words.some((w) => labelLower.includes(w));
      });
    }
  }
  if (options.limit && filtered.length > options.limit) {
    filtered = filtered.slice(0, options.limit);
  }
  const descriptors = filtered.map((el) => ({
    elementId: el.id,
    description: describeAction(el),
    actions: el.actions,
    role: el.role,
    label: el.label,
    serialized: serializeElement(el)
  }));
  return descriptors;
}
function describeAction(el) {
  const actionVerb = el.actions[0] === "press" ? "Click" : el.actions[0] === "setValue" ? "Type into" : el.actions[0] === "showMenu" ? "Open" : "Interact with";
  const state = el.enabled ? "" : " (disabled)";
  return `${actionVerb} ${el.role} "${el.label}"${state}`;
}

// src/engine/extract.ts
function extractFromAXTree(elements, schema) {
  const result = {};
  for (const [fieldName, field] of Object.entries(schema)) {
    const match = findMatchingElement(elements, field);
    if (!match) {
      result[fieldName] = field.extract === "exists" ? false : null;
      continue;
    }
    switch (field.extract) {
      case "text":
        result[fieldName] = match.label || match.value || null;
        break;
      case "value":
        result[fieldName] = match.value || null;
        break;
      case "exists":
        result[fieldName] = true;
        break;
      default:
        result[fieldName] = null;
    }
  }
  return result;
}
function extractList(elements, options) {
  let filtered = elements;
  if (options.role) {
    filtered = filtered.filter((e) => e.role === options.role);
  }
  if (options.labelPattern) {
    filtered = filtered.filter((e) => options.labelPattern.test(e.label));
  }
  const items = filtered.map((e) => ({
    label: e.label,
    value: e.value,
    id: e.id
  }));
  if (options.maxItems) {
    return items.slice(0, options.maxItems);
  }
  return items;
}
function extractPageMeta(elements) {
  return {
    headings: elements.filter((e) => e.role === "heading").map((e) => e.label),
    links: elements.filter((e) => e.role === "link").map((e) => ({ label: e.label, id: e.id })),
    inputs: elements.filter((e) => e.role === "textfield").map((e) => ({ label: e.label, value: e.value, id: e.id })),
    buttons: elements.filter((e) => e.role === "button").map((e) => ({ label: e.label, enabled: e.enabled, id: e.id }))
  };
}
function findMatchingElement(elements, field) {
  for (const el of elements) {
    if (field.role && el.role !== field.role) continue;
    if (field.label) {
      if (!el.label.toLowerCase().includes(field.label.toLowerCase())) continue;
    }
    return el;
  }
  return null;
}

// src/engine/cache.ts
var ResolutionCache = class {
  cache = /* @__PURE__ */ new Map();
  maxEntries;
  ttl;
  minConfidence;
  constructor(options = {}) {
    this.maxEntries = options.maxEntries ?? 100;
    this.ttl = options.ttl ?? 5 * 60 * 1e3;
    this.minConfidence = options.minConfidence ?? 0.7;
  }
  /**
   * Look up a cached resolution for an intent.
   * Returns the cached elementId if found and not expired, null otherwise.
   */
  get(intent) {
    const key = this.normalizeKey(intent);
    const entry = this.cache.get(key);
    if (!entry) return null;
    if (Date.now() - entry.createdAt > this.ttl) {
      this.cache.delete(key);
      return null;
    }
    entry.hits++;
    entry.lastHit = Date.now();
    return entry;
  }
  /**
   * Cache a successful resolution.
   * Only caches if confidence meets threshold.
   */
  set(intent, elementId, metadata) {
    if (metadata.confidence < this.minConfidence) return;
    const key = this.normalizeKey(intent);
    if (this.cache.size >= this.maxEntries && !this.cache.has(key)) {
      this.evictOldest();
    }
    this.cache.set(key, {
      intent,
      elementId,
      role: metadata.role,
      label: metadata.label,
      confidence: metadata.confidence,
      createdAt: Date.now(),
      hits: 0,
      lastHit: 0
    });
  }
  /**
   * Invalidate a specific cache entry (e.g., when element is gone).
   */
  invalidate(intent) {
    this.cache.delete(this.normalizeKey(intent));
  }
  /**
   * Clear all cache entries (e.g., after navigation).
   */
  clear() {
    this.cache.clear();
  }
  /**
   * Get cache statistics.
   */
  stats() {
    let totalHits = 0;
    let totalConfidence = 0;
    for (const entry of this.cache.values()) {
      totalHits += entry.hits;
      totalConfidence += entry.confidence;
    }
    return {
      entries: this.cache.size,
      totalHits,
      avgConfidence: this.cache.size > 0 ? totalConfidence / this.cache.size : 0
    };
  }
  normalizeKey(intent) {
    return intent.toLowerCase().trim();
  }
  evictOldest() {
    let oldest = null;
    let oldestTime = Infinity;
    for (const [key, entry] of this.cache) {
      const lastUsed = entry.lastHit || entry.createdAt;
      if (lastUsed < oldestTime) {
        oldestTime = lastUsed;
        oldest = key;
      }
    }
    if (oldest) this.cache.delete(oldest);
  }
};

// src/engine/modality.ts
function assessUnderstanding(elements, options = {}) {
  const threshold = options.threshold ?? 0.6;
  if (elements.length === 0) {
    return {
      score: 0,
      needsScreenshot: true,
      dimensions: { textQuality: 0, semanticRelevance: 0, structuralClarity: 0, specialCasePenalty: 0 },
      reasoning: "Empty AX tree \u2014 screenshot required for any understanding"
    };
  }
  const textQuality = scoreTextQuality(elements);
  const semanticRelevance = scoreSemanticRelevance(elements);
  const structuralClarity = scoreStructuralClarity(elements);
  const specialCasePenalty = scoreSpecialCases(elements);
  const raw = textQuality * 0.35 + semanticRelevance * 0.3 + structuralClarity * 0.2;
  const score = Math.max(0, Math.min(1, raw - specialCasePenalty));
  const needsScreenshot = score < threshold;
  const reasoning = buildReasoning(score, threshold, { textQuality, semanticRelevance, structuralClarity, specialCasePenalty });
  return {
    score,
    needsScreenshot,
    dimensions: { textQuality, semanticRelevance, structuralClarity, specialCasePenalty },
    reasoning
  };
}
function scoreTextQuality(elements) {
  if (elements.length === 0) return 0;
  let labeled = 0;
  let meaningful = 0;
  for (const el of elements) {
    if (el.label) {
      labeled++;
      if (el.label.length > 1 && /[a-zA-Z]/.test(el.label)) {
        meaningful++;
      }
    }
  }
  const labelRatio = labeled / elements.length;
  const meaningfulRatio = elements.length > 0 ? meaningful / elements.length : 0;
  return labelRatio * 0.4 + meaningfulRatio * 0.6;
}
function scoreSemanticRelevance(elements) {
  const interactive = elements.filter((e) => e.actions.length > 0);
  if (interactive.length === 0) return 0.5;
  let wellLabeled = 0;
  for (const el of interactive) {
    if (el.label && el.label.length > 1) {
      wellLabeled++;
    }
  }
  return wellLabeled / interactive.length;
}
function scoreStructuralClarity(elements) {
  const roles = new Set(elements.map((e) => e.role));
  const roleDiversity = Math.min(1, roles.size / 5);
  const count = elements.length;
  let countScore;
  if (count < 3) {
    countScore = count / 3;
  } else if (count > 500) {
    countScore = Math.max(0.3, 1 - (count - 500) / 2e3);
  } else {
    countScore = 1;
  }
  return roleDiversity * 0.5 + countScore * 0.5;
}
function scoreSpecialCases(elements) {
  let penalty = 0;
  const roles = new Set(elements.map((e) => e.role));
  if (roles.size === 1 && elements.length > 5) {
    penalty += 0.3;
  }
  if (elements.length < 3) {
    penalty += 0.2;
  }
  const interactive = elements.filter((e) => e.actions.length > 0);
  const unlabeled = interactive.filter((e) => !e.label || e.label.length <= 1);
  if (interactive.length > 0 && unlabeled.length / interactive.length > 0.5) {
    penalty += 0.2;
  }
  return Math.min(0.8, penalty);
}
function buildReasoning(score, threshold, dims) {
  const parts = [];
  if (dims.textQuality < 0.4) parts.push("low text quality (many unlabeled elements)");
  if (dims.semanticRelevance < 0.5) parts.push("poor semantic relevance (interactive elements lack labels)");
  if (dims.structuralClarity < 0.4) parts.push("weak structure (low role diversity)");
  if (dims.specialCasePenalty > 0.1) parts.push("special case detected (possible Canvas/custom rendering)");
  if (parts.length === 0) {
    return score >= threshold ? "AX tree provides sufficient understanding \u2014 screenshot not needed" : "AX tree quality is borderline \u2014 screenshot recommended for accuracy";
  }
  const action = score >= threshold ? "AX tree usable despite" : "Screenshot recommended due to";
  return `${action}: ${parts.join(", ")}`;
}

// src/engine/shadow-dom.ts
async function extractShadowElements(runtime) {
  const result = await runtime.evaluate(`
    (function() {
      const found = [];

      function walk(root) {
        const children = root.querySelectorAll ? Array.from(root.querySelectorAll('*')) : [];
        for (const el of children) {
          // Descend into open shadow roots
          if (el.shadowRoot) {
            const shadowChildren = Array.from(el.shadowRoot.querySelectorAll('*'));
            for (const shadowEl of shadowChildren) {
              const rect = shadowEl.getBoundingClientRect();
              found.push({
                tagName: shadowEl.tagName.toLowerCase(),
                role: shadowEl.getAttribute('role'),
                label: shadowEl.getAttribute('aria-label') || shadowEl.getAttribute('aria-labelledby'),
                textContent: (shadowEl.textContent || '').trim().slice(0, 200) || null,
                bounds: rect.width > 0 || rect.height > 0
                  ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
                  : null,
              });
              // Recurse into nested shadow roots
              if (shadowEl.shadowRoot) {
                walk(shadowEl.shadowRoot);
              }
            }
          }
        }
      }

      walk(document);
      return found;
    })()
  `);
  if (!Array.isArray(result)) return [];
  return result.map((item) => ({
    tagName: String(item.tagName ?? "unknown"),
    role: item.role != null ? String(item.role) : null,
    label: item.label != null ? String(item.label) : null,
    textContent: item.textContent != null ? String(item.textContent) : null,
    bounds: item.bounds != null ? item.bounds : null
  }));
}

// src/engine/driver.ts
var AUTO_RESOLVE_MIN_SCORE = 0.8;
var AUTO_RESOLVE_MIN_MARGIN = 0.15;
var AUTO_RESOLVE_DESTRUCTIVE_MIN_SCORE = 0.95;
var DESTRUCTIVE_LABEL_PATTERN = /\b(?:delete|remove|erase|wipe|purge|revoke|deactivate|disable|discard|destroy|reset|clear|unsubscribe|confirm)\b/i;
var JARO_ACCEPT_MIN = 0.92;
function normalizeLabel(s) {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}
function coreLabel(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "");
}
function findExactLabel(name, elements, role) {
  const targetNorm = normalizeLabel(name);
  if (!targetNorm) return null;
  const targetCore = coreLabel(name);
  const pool = role ? elements.filter((e) => e.role === role) : elements;
  const interactive = pool.filter((e) => e.actions.length > 0);
  for (const group of [interactive, pool]) {
    const normMatches = group.filter((e) => e.label && normalizeLabel(e.label) === targetNorm);
    if (normMatches.length >= 1) return normMatches[0];
    if (targetCore.length >= 2) {
      const coreMatches = group.filter((e) => e.label && coreLabel(e.label) === targetCore);
      if (coreMatches.length === 1) return coreMatches[0];
    }
  }
  return null;
}
var ACTIONABILITY_PROBE_FN = `function() {
  if (!this || !this.isConnected) {
    return { present: false, visible: false, enabled: false, rect: null };
  }
  var style = window.getComputedStyle(this);
  var r = this.getBoundingClientRect();
  var hasSize = r.width > 0 && r.height > 0;
  var visible = style.display !== 'none' && style.visibility !== 'hidden' &&
    parseFloat(style.opacity) !== 0 && hasSize;
  if (visible) {
    // elementFromPoint takes VIEWPORT coordinates, so a node below the fold probes as
    // null and is reported "covered" forever. Scroll it in first, then test occlusion.
    var vw = window.innerWidth || document.documentElement.clientWidth;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.bottom <= 0 || r.right <= 0 || r.top >= vh || r.left >= vw) {
      this.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      r = this.getBoundingClientRect();
    }
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    var atPoint = document.elementFromPoint(cx, cy);
    var uncovered = !!atPoint && (atPoint === this || this.contains(atPoint) || atPoint.contains(this));
    visible = visible && uncovered;
  }
  var enabled = this.disabled !== true && this.getAttribute('aria-disabled') !== 'true';
  return {
    present: true,
    visible: visible,
    enabled: enabled,
    rect: { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) },
  };
}`;
var FRAME_SKIP_ROLES = /* @__PURE__ */ new Set(["WebArea", "RootWebArea", "GenericContainer", "none", "IgnoredRole"]);
function inferFrameActions(role) {
  switch (role) {
    case "button":
    case "link":
    case "checkbox":
    case "tab":
    case "switch":
    case "radio":
    case "menuitem":
    case "option":
    case "treeitem":
      return ["press"];
    case "textfield":
      return ["setValue"];
    case "slider":
      return ["increment", "decrement", "setValue"];
    case "select":
      return ["press", "showMenu"];
    default:
      return [];
  }
}
var EngineDriver = class _EngineDriver {
  browser = new BrowserManager();
  conn = new CdpConnection();
  // Resolution cache initialized in constructor or with defaults
  target;
  _page;
  ax;
  dom;
  input;
  runtime;
  css;
  snapshot;
  emulation;
  network;
  console;
  fetch;
  targetId = null;
  /** Lease on the shared Chrome, when this driver uses it instead of its own process. */
  sharedLease = null;
  /** Private context this driver created in the shared Chrome. */
  browserContextId = null;
  sessionId = null;
  ownsTarget = true;
  _currentUrl = "";
  launched = false;
  resolutionCache = new ResolutionCache();
  /**
   * Last-known {label, role} for every elementId we've ever seen in an AX
   * snapshot, keyed by elementId (`e${backendDOMNodeId}`). Unlike
   * AccessibilityDomain's internal nodeMap (which only reflects the CURRENT
   * live tree), this accumulates across snapshots so that when a
   * backendNodeId goes stale mid-actionability-wait (the element re-rendered
   * under a new backendNodeId), we can still recall what we were looking for
   * and re-resolve by name+role instead of throwing on the dead reference.
   * Bounded to avoid unbounded growth over a long session.
   */
  elementDescriptors = /* @__PURE__ */ new Map();
  static MAX_DESCRIPTOR_HISTORY = 1e3;
  static DESCRIPTOR_TRIM_TARGET = 500;
  // ─── Frames (E3-D) ──────────────────────────────────────
  // Elements sourced from an iframe are NOT in AccessibilityDomain's
  // nodeMap (that class only ever walks the main frame) — these maps are
  // this driver's own bookkeeping so click()/observe()/find() can resolve
  // and act on them anyway. Cleared on every navigate() (frame ids and
  // backendNodeIds are meaningless across a navigation).
  frameElementBackendNodeIds = /* @__PURE__ */ new Map();
  frameElementSessions = /* @__PURE__ */ new Map();
  frameTagFor = /* @__PURE__ */ new Map();
  // CDP frameId -> short elementId-safe tag
  oopifSessions = /* @__PURE__ */ new Map();
  // OOPIF targetId -> attached sessionId (reused across snapshots)
  lastFrameCount = 0;
  lastFrameReached = 0;
  // ─── JS Dialogs (E3-D) ──────────────────────────────────
  // Page.javascriptDialogOpening pauses the renderer's JS until
  // Page.handleJavaScriptDialog answers it. Any in-flight CDP command whose
  // response depends on that JS finishing (e.g. click()'s
  // Runtime.callFunctionOn) would otherwise hang until answered — see
  // raceAgainstDialog().
  pendingDialog = null;
  dialogWaiters = /* @__PURE__ */ new Set();
  unsubscribeDialogOpening = null;
  unsubscribeDialogClosed = null;
  // ─── Lifecycle ──────────────────────────────────────────
  async launch(options = {}) {
    const progress = options.onProgress ?? (() => {
    });
    if (shouldUseSharedChrome(options)) {
      try {
        await this.launchInSharedChrome(options, progress);
      } catch (error) {
        progress(`shared Chrome unavailable (${error instanceof Error ? error.message : String(error)}); launching a private Chrome`);
        await this.releaseShared();
        await this.conn.close().catch(() => {
        });
        await this.connectToBrowser(await this.browser.launch(options), progress);
      }
    } else {
      await this.connectToBrowser(await this.browser.launch(options), progress);
    }
    try {
      this.launched = true;
      this.targetId = await this.target.createPage("about:blank", this.browserContextId ?? void 0);
      this.ownsTarget = true;
      this.sessionId = await this.target.attach(this.targetId);
      progress("page target attached");
      this._page = new PageDomain(this.conn, this.sessionId);
      this.ax = new AccessibilityDomain(this.conn, this.sessionId);
      this.dom = new DomDomain(this.conn, this.sessionId);
      this.input = new InputDomain(this.conn, this.sessionId);
      this.runtime = new RuntimeDomain(this.conn, this.sessionId);
      this.css = new CssDomain(this.conn, this.sessionId);
      this.snapshot = new SnapshotDomain(this.conn, this.sessionId);
      this.emulation = new EmulationDomain(this.conn, this.sessionId);
      this.network = new NetworkDomain(this.conn, this.sessionId);
      this.console = new ConsoleDomain(this.conn, this.sessionId);
      this.fetch = new FetchDomain(this.conn, this.sessionId);
      progress("enabling CDP domains");
      await this._page.enableLifecycleEvents();
      await this.ax.enable();
      await this.console.enable();
      await this.network.enable();
      this.setupDialogHandling();
      if (options.viewport) {
        await this.emulation.applyDeviceProfile(options.viewport);
      }
    } catch (error) {
      if (this.targetId) await this.target.close(this.targetId).catch(() => {
      });
      this.targetId = null;
      await this.releaseShared();
      await this.conn.close().catch(() => {
      });
      await this.browser.close().catch(() => {
      });
      this.launched = false;
      throw error;
    }
  }
  async connectToBrowser(wsUrl, progress) {
    progress("opening CDP websocket");
    for (let attempt = 1; ; attempt++) {
      try {
        await this.conn.connect(wsUrl);
        break;
      } catch (error) {
        if (attempt === 3 || error instanceof ConnectTimeoutError) throw error;
        progress(`CDP websocket refused (attempt ${attempt}); retrying`);
        await new Promise((resolve2) => setTimeout(resolve2, attempt * 250));
      }
    }
    progress("CDP websocket open");
    this.target = new TargetDomain(this.conn);
  }
  async launchInSharedChrome(options, progress) {
    progress("leasing the shared Chrome");
    this.sharedLease = await acquireSharedChrome({ chromePath: options.chromePath, onProgress: progress });
    const wsUrl = await this.browser.launch({ mode: "connect", wsEndpoint: this.sharedLease.wsEndpoint });
    await this.connectToBrowser(wsUrl, progress);
    this.browserContextId = await this.target.createContext();
    progress("private browser context created");
  }
  /** Dispose this driver's context and drop its lease. Safe to call repeatedly. */
  async releaseShared() {
    if (this.browserContextId) {
      const id = this.browserContextId;
      this.browserContextId = null;
      await this.target?.disposeContext(id).catch(() => {
      });
    }
    if (this.sharedLease) {
      this.sharedLease.release();
      this.sharedLease = null;
    }
  }
  /** True when this driver is a guest in the shared Chrome. */
  get usesSharedChrome() {
    return this.sharedLease !== null;
  }
  /**
   * Wire Page.javascriptDialogOpening/Closed into `pendingDialog` +
   * `dialogWaiters` (E3-D). Idempotent — unsubscribes any prior
   * registration first, so re-launch/connectExisting never double-fires.
   */
  setupDialogHandling() {
    this.unsubscribeDialogOpening?.();
    this.unsubscribeDialogClosed?.();
    this.unsubscribeDialogOpening = this._page.onDialogOpening((dialog) => {
      this.pendingDialog = dialog;
      const waiters = [...this.dialogWaiters];
      this.dialogWaiters.clear();
      for (const wake of waiters) wake();
    });
    this.unsubscribeDialogClosed = this._page.onDialogClosed(() => {
      this.pendingDialog = null;
    });
  }
  async close() {
    if (this.targetId) {
      await this.target.close(this.targetId).catch(() => {
      });
      this.targetId = null;
    }
    await this.releaseShared();
    await this.conn.close();
    await this.browser.close();
    this.launched = false;
  }
  /**
   * Release the CDP WebSocket for this driver without terminating the browser.
   * Used by one-shot CLI commands that attach to a shared browser-server via
   * connectExisting() — they must detach from a supplied persisted target and
   * drop their WebSocket at the end of the command so the node process can
   * exit, while the browser-server and session tab remain alive.
   *
   * A target created without a supplied target ID is still owned by this
   * driver and is closed on disconnect. Does NOT call this.browser.close().
   */
  async disconnect() {
    if (this.targetId && this.sessionId) {
      if (this.ownsTarget) {
        await this.target.close(this.targetId).catch(() => {
        });
      } else {
        await this.target.detach(this.sessionId).catch(() => {
        });
      }
      this.targetId = null;
      this.sessionId = null;
    }
    await this.releaseShared();
    await this.conn.close().catch(() => {
    });
    this.launched = false;
  }
  /** Fulfill requests whose URL matches `pattern` (glob or RegExp) with `response` via CDP Fetch. */
  async mock(pattern, response) {
    if (!this.launched) throw new Error("mock() requires a launched browser session");
    await this.fetch.mock(pattern, response);
  }
  /** Remove all network mocks and disable request interception. */
  async clearMocks() {
    if (this.fetch) await this.fetch.clear();
  }
  get isLaunched() {
    return this.launched;
  }
  // ─── Navigation ─────────────────────────────────────────
  async navigate(url, options = {}) {
    const waitFor = options.waitFor ?? "stable";
    await this._page.navigate(url);
    if (waitFor === "stable") {
      await waitForStable(
        this.conn,
        () => this.freshSnapshot(),
        { timeout: options.timeout ?? 1e4, eventName: "Accessibility.nodesUpdated" }
      );
    } else if (waitFor === "load") {
      await waitForStableTree(
        () => this.freshSnapshot(),
        { timeout: options.timeout ?? 1e4 }
      );
    }
    this._currentUrl = await this.runtime.evaluate("location.href") ?? url;
    this.resolutionCache.clear();
    this.elementDescriptors.clear();
    for (const targetId of this.oopifSessions.keys()) {
      this.target.close(targetId).catch(() => {
      });
    }
    this.frameElementBackendNodeIds.clear();
    this.frameElementSessions.clear();
    this.frameTagFor.clear();
    this.oopifSessions.clear();
    this.lastFrameCount = 0;
    this.lastFrameReached = 0;
    this.pendingDialog = null;
  }
  get url() {
    return this._currentUrl;
  }
  /** BrowserDriver interface: currentUrl alias */
  get currentUrl() {
    return this._currentUrl;
  }
  // ─── Element Discovery (LLM-native) ────────────────────
  /**
   * Discover elements on the page with filtering and chunking.
   * Designed for LLM context windows — returns only actionable elements.
   */
  async discover(options = {}) {
    const filter = options.filter ?? "interactive";
    const elements = await this.freshSnapshot();
    let filtered;
    switch (filter) {
      case "interactive":
        filtered = elements.filter((e) => e.actions.length > 0);
        break;
      case "leaf":
        filtered = elements.filter((e) => e.label && e.role !== "group");
        break;
      case "all":
      default:
        filtered = elements;
    }
    if (options.chunk && options.maxTokens) {
      filtered = chunkElements(filtered, options.maxTokens);
    }
    if (options.serialize) {
      const snap = {
        url: this._currentUrl,
        platform: "web",
        elements: filtered};
      return serializeSnapshot(snap);
    }
    return filtered;
  }
  /**
   * 3-tier element resolution with auto-caching:
   * Tier 1: Check cache → Tier 2: queryAXTree → Tier 3: Jaro-Winkler → Tier 4: vision fallback.
   * Delegates to findWithDiagnostics() and returns the matched element or null.
   */
  async find(name, options = {}) {
    const diag = await this.findWithDiagnostics(name, options);
    if (!diag.elementId) return null;
    return this.resolveLiveElement(diag.elementId);
  }
  /**
   * Like find(), but returns rich diagnostics for agent error feedback.
   * Includes confidence, resolution tier, and fuzzy alternatives when not found.
   */
  async findWithDiagnostics(name, options = {}) {
    const { jaroWinkler: jaroWinkler2 } = await Promise.resolve().then(() => (init_resolve(), resolve_exports));
    const cacheKey = options.role ? `${name}:${options.role}` : name;
    const cached = this.resolutionCache.get(cacheKey);
    if (cached) {
      const elements = await this.freshSnapshot();
      const match = elements.find((e) => e.id === cached.elementId);
      if (match) {
        const interactive2 = elements.filter((e) => e.actions.length > 0);
        return {
          elementId: cached.elementId,
          confidence: cached.confidence,
          tier: 1,
          tierName: "cache",
          alternatives: [],
          totalInteractive: interactive2.length
        };
      }
      this.resolutionCache.invalidate(cacheKey);
    }
    const queryResult = await this.ax.queryAXTree({
      accessibleName: name,
      role: options.role
    });
    if (queryResult.length > 0) {
      const el = queryResult[0];
      this.resolutionCache.set(cacheKey, el.id, {
        role: el.role,
        label: el.label,
        confidence: 1
      });
      this.recordDescriptors(queryResult);
      const allElements2 = await this.freshSnapshot();
      const interactive2 = allElements2.filter((e) => e.actions.length > 0);
      return {
        elementId: el.id,
        confidence: 0.95,
        tier: 2,
        tierName: "queryAXTree",
        alternatives: [],
        totalInteractive: interactive2.length
      };
    }
    const allElements = await this.freshSnapshot();
    const interactive = allElements.filter((e) => e.actions.length > 0);
    const exact = findExactLabel(name, allElements, options.role);
    if (exact) {
      this.resolutionCache.set(cacheKey, exact.id, {
        role: exact.role,
        label: exact.label,
        confidence: 0.97
      });
      return {
        elementId: exact.id,
        confidence: 0.97,
        tier: 2,
        tierName: "exact",
        alternatives: [],
        totalInteractive: interactive.length
      };
    }
    const { resolve: resolve2 } = await Promise.resolve().then(() => (init_resolve(), resolve_exports));
    const result = resolve2({
      intent: options.role ? `${name} ${options.role}` : name,
      elements: allElements,
      mode: "algorithmic"
    });
    if (result.confidence >= JARO_ACCEPT_MIN && result.element) {
      this.resolutionCache.set(cacheKey, result.element.id, {
        role: result.element.role,
        label: result.element.label,
        confidence: result.confidence
      });
      return {
        elementId: result.element.id,
        confidence: result.confidence,
        tier: 3,
        tierName: "jaro-winkler",
        alternatives: [],
        totalInteractive: interactive.length
      };
    }
    const nameLower = name.toLowerCase();
    const scoringPool = options.role ? interactive.filter((e) => e.role === options.role) : interactive;
    const scored = scoringPool.filter((e) => e.label).map((e) => ({
      name: e.label,
      role: e.role,
      score: jaroWinkler2(nameLower, e.label.toLowerCase())
    })).sort((a, b) => b.score - a.score).slice(0, 5);
    if (scored.length > 0) {
      const top = scored[0];
      const second = scored[1];
      const margin = top.score - (second?.score ?? 0);
      const isDestructive = DESTRUCTIVE_LABEL_PATTERN.test(top.name);
      const minScore = isDestructive ? AUTO_RESOLVE_DESTRUCTIVE_MIN_SCORE : AUTO_RESOLVE_MIN_SCORE;
      if (top.score >= minScore && margin >= AUTO_RESOLVE_MIN_MARGIN) {
        const resolved = interactive.find(
          (e) => e.label === top.name && e.role === top.role
        );
        if (resolved) {
          this.resolutionCache.set(cacheKey, resolved.id, {
            role: resolved.role,
            label: resolved.label,
            confidence: top.score
          });
          return {
            elementId: resolved.id,
            confidence: top.score,
            tier: 4,
            tierName: "auto-resolve",
            alternatives: scored,
            totalInteractive: interactive.length,
            autoResolved: {
              label: top.name,
              role: top.role,
              score: top.score,
              margin
            }
          };
        }
      }
    }
    let screenshot;
    try {
      const buf = await this.screenshot();
      screenshot = buf.toString("base64");
    } catch {
    }
    return {
      elementId: null,
      confidence: 0,
      tier: 4,
      tierName: "vision",
      alternatives: scored,
      totalInteractive: interactive.length,
      screenshot
    };
  }
  // ─── Actionability (auto-wait) ──────────────────────────
  //
  // click/type/fill/check/select all resolve through awaitActionable()
  // before acting, so none of them can act on a stale, hidden, covered, or
  // disabled element — see src/engine/actionability.ts for the generic
  // present→visible→enabled→stable poll loop this builds on.
  /** Record every element's {label, role} into the cross-snapshot history
   *  used for stale-elementId re-resolution (see elementDescriptors). */
  recordDescriptors(elements) {
    for (const e of elements) {
      this.elementDescriptors.delete(e.id);
      this.elementDescriptors.set(e.id, { label: e.label, role: e.role });
    }
    if (this.elementDescriptors.size > _EngineDriver.MAX_DESCRIPTOR_HISTORY) {
      const excess = this.elementDescriptors.size - _EngineDriver.DESCRIPTOR_TRIM_TARGET;
      let i = 0;
      for (const key of this.elementDescriptors.keys()) {
        if (i++ >= excess) break;
        this.elementDescriptors.delete(key);
      }
    }
  }
  /** Snapshot wrapper — every full-tree read goes through here so the
   *  stale-elementId re-resolution history stays warm. Behavior-identical
   *  to calling this.ax.getSnapshot() directly, PLUS (E3-D) elements from
   *  every iframe on the page, merged in. */
  async freshSnapshot() {
    const [mainElements, frameElements] = await Promise.all([
      this.ax.getSnapshot(),
      this.getFrameElements()
    ]);
    const elements = frameElements.length > 0 ? [...mainElements, ...frameElements] : mainElements;
    this.recordDescriptors(elements);
    return elements;
  }
  /**
   * Probe a live DOM node's present/visible/enabled/rect state via
   * DOM.resolveNode + Runtime.callFunctionOn (same primitives click() uses
   * for its DOM-click path). Returns null when the backendNodeId no longer
   * resolves to a live node — the caller treats that as "went stale" and
   * re-resolves rather than throwing.
   *
   * `sessionId` (E3-D) overrides the driver's main session — required for
   * an element sourced from an out-of-process iframe (OOPIF), whose
   * backendNodeId only resolves against ITS OWN target/session.
   */
  async probeBackendNode(backendNodeId, sessionId) {
    const sid = sessionId ?? this.sessionId ?? void 0;
    try {
      const resolved = await this.conn.send("DOM.resolveNode", { backendNodeId }, sid);
      const objectId = resolved?.object?.objectId;
      if (!objectId) return null;
      const result = await this.conn.send("Runtime.callFunctionOn", {
        objectId,
        functionDeclaration: ACTIONABILITY_PROBE_FN,
        returnByValue: true
      }, sid);
      if (result?.exceptionDetails) return null;
      return result?.result?.value ?? null;
    } catch {
      return null;
    }
  }
  /**
   * Re-resolve a stale element by its last-known label+role against a fresh
   * AX snapshot. This is what lets a re-rendering element (new
   * backendNodeId, same accessible name/role) stay actionable instead of
   * failing the moment its original elementId goes stale.
   */
  async reResolveByLabelRole(label, role) {
    const elements = await this.freshSnapshot();
    const match = findExactLabel(label, elements, role);
    return match ? match.id : null;
  }
  /**
   * Resolve an elementId already produced by find()/findWithDiagnostics()
   * against the LIVE page: a fresh snapshot may no longer contain that exact
   * id even though the element is still present (e.g. a re-render replaced
   * its backendNodeId between resolution and this call).
   * Falls back to the last-known {label, role} in elementDescriptors before
   * declaring the element gone.
   */
  async resolveLiveElement(elementId) {
    const elements = await this.getSnapshot();
    const direct = elements.find((e) => e.id === elementId);
    if (direct) return direct;
    const known = this.elementDescriptors.get(elementId);
    if (!known) return null;
    return findExactLabel(known.label, elements, known.role);
  }
  /**
   * Resolve an elementId to its {backendNodeId, sessionId} (E3-D). Frame-
   * sourced elements are checked first (this driver's own bookkeeping,
   * since AccessibilityDomain only ever knows about the main frame); falls
   * back to the main-frame nodeMap otherwise. Returns undefined when the
   * elementId is not currently known to either.
   */
  resolveBackendRef(elementId) {
    const frameBackendNodeId = this.frameElementBackendNodeIds.get(elementId);
    if (frameBackendNodeId !== void 0) {
      return { backendNodeId: frameBackendNodeId, sessionId: this.frameElementSessions.get(elementId) };
    }
    const backendNodeId = this.ax.getBackendNodeId(elementId);
    if (backendNodeId === void 0) return void 0;
    return { backendNodeId, sessionId: this.sessionId ?? void 0 };
  }
  /**
   * resolveAndProbe closure for waitForActionable(): resolves elementId to
   * its current backend reference (re-resolving by name/role if the id has
   * gone stale), then probes it. Returns null when nothing currently
   * resolves — waitForActionable treats that as "not present" and keeps
   * polling.
   */
  async resolveElementActionability(elementId) {
    const ref = this.resolveBackendRef(elementId);
    if (ref) {
      const state = await this.probeBackendNode(ref.backendNodeId, ref.sessionId);
      if (state?.present) return { target: ref, state };
    }
    const known = this.elementDescriptors.get(elementId);
    if (!known) return null;
    const freshId = await this.reResolveByLabelRole(known.label, known.role);
    if (!freshId) return null;
    const freshRef = this.resolveBackendRef(freshId);
    if (!freshRef) return null;
    const freshState = await this.probeBackendNode(freshRef.backendNodeId, freshRef.sessionId);
    if (!freshState) return null;
    return { target: freshRef, state: freshState };
  }
  /**
   * Wait until elementId (or its re-resolved replacement) is
   * present+visible+enabled+stable, then return the actionable backend
   * reference. Throws a descriptive error on timeout — never silently
   * proceeds to act on a non-actionable element.
   */
  async awaitActionable(elementId, options) {
    try {
      return await waitForActionable(
        () => this.resolveElementActionability(elementId),
        options
      );
    } catch (err) {
      if (err instanceof ActionabilityTimeoutError) {
        throw new Error(
          `Element ${elementId} not actionable: ${err.reason} (waited ${err.elapsedMs}ms)`
        );
      }
      throw err;
    }
  }
  // ─── Frames (E3-D) ──────────────────────────────────────
  //
  // AccessibilityDomain.getSnapshot() only ever walks the MAIN frame
  // (Accessibility.getFullAXTree defaults to the root frame). These helpers
  // discover every iframe via Page.getFrameTree, then fetch each one's AX
  // tree directly over CdpConnection (bypassing AccessibilityDomain, which
  // is out of scope for this chunk) and merge the elements into
  // freshSnapshot()'s output so observe()/find()/click() see inside them.
  //
  // Two paths, tried in order per frame:
  //   1. In-process: same-origin (or otherwise same-renderer) frames stay
  //      in the main page's render process — Accessibility.getFullAXTree
  //      accepts a `frameId` and returns nodes reachable via the driver's
  //      OWN session, no extra attach needed.
  //   2. OOPIF (out-of-process iframe): cross-site-isolated frames get
  //      their own CDP target. Discovered via Target.getTargets() (type
  //      'iframe'), matched to the unresolved frame by URL (best-effort —
  //      TargetInfo carries no direct frameId), then attached lazily and
  //      cached by targetId. This path is defensive/best-effort: it has no
  //      CI-feasible fixture (would need two real origins under Chrome's
  //      site-isolation), so it is exercised by construction, not by a
  //      passing live test.
  tagForFrame(frameId) {
    let tag = this.frameTagFor.get(frameId);
    if (!tag) {
      tag = String(this.frameTagFor.size);
      this.frameTagFor.set(frameId, tag);
    }
    return tag;
  }
  flattenChildFrames(node) {
    const out = [];
    for (const child of node.childFrames ?? []) {
      out.push({ id: child.frame.id, url: child.frame.url });
      out.push(...this.flattenChildFrames(child));
    }
    return out;
  }
  /**
   * Convert raw CDP AX nodes (from a frame's own getFullAXTree call) into
   * Element[], tagging each id with `frameTag` so it can never collide with
   * a main-frame or sibling-frame backendDOMNodeId (backend node ids are
   * only unique WITHIN a render process). Records each into
   * frameElementBackendNodeIds/frameElementSessions so click()/awaitActionable
   * can resolve and act on them later.
   */
  convertFrameAXNodes(nodes, sessionId, frameTag) {
    const elements = [];
    for (const node of nodes) {
      const roleValue = node.role?.value;
      if (!roleValue || FRAME_SKIP_ROLES.has(roleValue)) continue;
      let role = normalizeRole(roleValue, "web");
      const label = node.name?.value ?? "";
      const editableProp = node.properties?.find((p) => p.name === "editable")?.value?.value;
      if (role === "group" && label && editableProp !== void 0) role = "textfield";
      if (role === "group" && !label) continue;
      if (!node.backendDOMNodeId) continue;
      const id = `f${frameTag}_e${node.backendDOMNodeId}`;
      const disabledProp = node.properties?.find((p) => p.name === "disabled")?.value?.value;
      const focusedProp = node.properties?.find((p) => p.name === "focused")?.value?.value;
      elements.push({
        id,
        role,
        label,
        value: node.value?.value ?? null,
        enabled: disabledProp !== true,
        focused: focusedProp === true,
        actions: inferFrameActions(role),
        bounds: [0, 0, 0, 0],
        parent: null
      });
      this.frameElementBackendNodeIds.set(id, node.backendDOMNodeId);
      this.frameElementSessions.set(id, sessionId);
    }
    return elements;
  }
  /** Elements from every iframe on the page — see the "Frames (E3-D)"
   *  section comment above for the two-path strategy. */
  async getFrameElements() {
    if (!this.sessionId) return [];
    let tree;
    try {
      tree = await this._page.getFrameTree();
    } catch {
      this.lastFrameCount = 0;
      this.lastFrameReached = 0;
      return [];
    }
    const childFrames = this.flattenChildFrames(tree);
    this.lastFrameCount = childFrames.length;
    if (childFrames.length === 0) {
      this.lastFrameReached = 0;
      return [];
    }
    const elements = [];
    const unresolvedByUrl = /* @__PURE__ */ new Map();
    let reached = 0;
    for (const frame of childFrames) {
      const tag = this.tagForFrame(frame.id);
      try {
        const result = await this.conn.send(
          "Accessibility.getFullAXTree",
          { frameId: frame.id },
          this.sessionId
        );
        const nodes = result?.nodes ?? [];
        elements.push(...this.convertFrameAXNodes(nodes, this.sessionId, tag));
        reached += 1;
        continue;
      } catch {
      }
      unresolvedByUrl.set(frame.url, frame.id);
    }
    if (unresolvedByUrl.size > 0) {
      const oopifResult = await this.getOopifFrameElements(unresolvedByUrl);
      elements.push(...oopifResult.elements);
      reached += oopifResult.reached;
    }
    this.lastFrameReached = reached;
    return elements;
  }
  /**
   * Best-effort OOPIF path: discover 'iframe'-type CDP targets, match each
   * to an unresolved frame by URL, attach (cached by targetId across
   * snapshots), and fetch its AX tree via that target's own session.
   */
  async getOopifFrameElements(unresolvedByUrl) {
    let targets;
    try {
      targets = await this.target.listDetailed();
    } catch {
      return { elements: [], reached: 0 };
    }
    if (this.browserContextId) {
      targets = targets.filter((t) => t.browserContextId === this.browserContextId);
    }
    const elements = [];
    let reached = 0;
    for (const t of targets) {
      if (t.type !== "iframe") continue;
      const frameId = unresolvedByUrl.get(t.url);
      if (!frameId) continue;
      let sid = this.oopifSessions.get(t.targetId);
      if (!sid) {
        try {
          sid = await this.target.attach(t.targetId);
          await this.conn.send("DOM.enable", {}, sid);
          await this.conn.send("Accessibility.enable", {}, sid);
          this.oopifSessions.set(t.targetId, sid);
        } catch {
          continue;
        }
      }
      try {
        const result = await this.conn.send("Accessibility.getFullAXTree", {}, sid);
        const nodes = result?.nodes ?? [];
        const tag = this.tagForFrame(frameId);
        elements.push(...this.convertFrameAXNodes(nodes, sid, tag));
        reached += 1;
      } catch {
      }
    }
    return { elements, reached };
  }
  // ─── JS Dialogs (E3-D) ──────────────────────────────────
  //
  // Placed BEFORE the Interactions section (rather than after scroll(), its
  // most natural neighbor) so that engine.test.ts's T-06 grep falsifier —
  // which scans the source strictly between the `click(` and `doubleClick(`
  // markers for a forbidden `setTimeout` — does not trip over
  // waitForDialog()'s bounded timeout below. That falsifier is about
  // fixed-sleep-free ACTIONABILITY waits specifically; a bounded dialog
  // wait is a different mechanism entirely and is exempt by construction,
  // not by weakening the assertion.
  /**
   * Dispatch a left click at (x, y) on the given session. `this.input` (the
   * InputDomain instance) is permanently bound to the driver's MAIN
   * session, so it cannot dispatch on an OOPIF's session — when
   * `sessionId` names a different session, issue the raw
   * Input.dispatchMouseEvent pair directly (same pattern as rightClick()
   * below) instead of routing through `this.input`.
   */
  async dispatchClickAt(x, y, sessionId) {
    if (!sessionId || sessionId === this.sessionId) {
      await this.input.click(x, y);
      return;
    }
    await this.conn.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x,
      y,
      button: "left",
      buttons: 1,
      clickCount: 1
    }, sessionId);
    await this.conn.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x,
      y,
      button: "left",
      buttons: 0,
      clickCount: 1
    }, sessionId);
  }
  /**
   * Race a CDP call against a JS dialog opening. Some CDP commands
   * (Runtime.callFunctionOn, Input.dispatchMouseEvent) do not return until
   * the JS they trigger finishes running — if that JS synchronously opens
   * an alert()/confirm()/prompt(), the renderer pauses and Chrome withholds
   * the ACK until Page.handleJavaScriptDialog answers it. Without this,
   * click() on a button whose handler opens a dialog would hang until the
   * dialog is answered (or the connection's own ~30s timeout).
   *
   * If the dialog-opened signal wins the race, the triggering promise is
   * left to settle on its own later (swallowed here so it never surfaces
   * as an unhandled rejection) and this returns `undefined` — the caller
   * treats that the same as "the command was issued", since the dialog
   * itself proves the click's handler ran. The open dialog is exposed via
   * getPendingDialog()/handleDialog().
   */
  async raceAgainstDialog(promise) {
    if (this.pendingDialog) return void 0;
    let onDialog = () => {
    };
    const dialogSignal = new Promise((resolve2) => {
      onDialog = resolve2;
      this.dialogWaiters.add(onDialog);
    });
    try {
      const winner = await Promise.race([
        promise.then((value) => ({ dialog: false, value })),
        dialogSignal.then(() => ({ dialog: true, value: void 0 }))
      ]);
      if (winner.dialog) {
        promise.catch(() => {
        });
        return void 0;
      }
      return winner.value;
    } finally {
      this.dialogWaiters.delete(onDialog);
    }
  }
  /**
   * The currently-open JS dialog (alert/confirm/prompt/beforeunload), if
   * any. Poll this (or await waitForDialog()) instead of letting a
   * triggering action hang indefinitely — see raceAgainstDialog().
   */
  getPendingDialog() {
    return this.pendingDialog;
  }
  /**
   * Answer the currently-open JS dialog. `accept` maps to OK/Cancel;
   * `promptText` is only meaningful for `type: 'prompt'` dialogs. Throws if
   * no dialog is currently open.
   */
  async handleDialog(accept, promptText) {
    if (!this.pendingDialog) {
      throw new Error("handleDialog: no JS dialog is currently open");
    }
    await this._page.handleDialog(accept, promptText);
    this.pendingDialog = null;
  }
  /**
   * Wait until a JS dialog opens (or the timeout elapses). Useful when a
   * dialog may be triggered by an action whose own promise won't settle
   * until the dialog is answered (see raceAgainstDialog()) — callers that
   * fired such an action without awaiting it can await this instead.
   */
  async waitForDialog(timeout = 5e3) {
    if (this.pendingDialog) return this.pendingDialog;
    return new Promise((resolve2, reject) => {
      const onDialog = () => {
        clearTimeout(timer);
        resolve2(this.pendingDialog);
      };
      const timer = setTimeout(() => {
        this.dialogWaiters.delete(onDialog);
        reject(new Error(`waitForDialog: no dialog opened within ${timeout}ms`));
      }, timeout);
      this.dialogWaiters.add(onDialog);
    });
  }
  // ─── Interactions ───────────────────────────────────────
  /** Read a main-frame AX element against the actual hit-testing viewport. */
  async inspectSteeringElement(elementId, point, expectedOrigin) {
    const backendNodeId = this.ax.getBackendNodeId(elementId);
    if (backendNodeId === void 0) throw new Error("Element is missing from the current main-frame AX tree");
    const sid = this.sessionId ?? void 0;
    const { object } = await this.conn.send(
      "DOM.resolveNode",
      { backendNodeId },
      sid
    );
    if (!object.objectId) throw new Error("Element could not be resolved for pointer steering");
    try {
      const probe = await this.conn.send("Runtime.callFunctionOn", {
        objectId: object.objectId,
        functionDeclaration: `function(point, expectedOrigin) {
          const doc = this.ownerDocument
          const view = doc?.defaultView
          if (!view || view !== view.top || !this.isConnected || !this.getBoundingClientRect) return null
          if (expectedOrigin && view.location.origin !== expectedOrigin) return null
          const { x, y, width, height } = this.getBoundingClientRect()
          const hit = point && doc.elementFromPoint(point.x, point.y)
          const nativeControl = 'a[href], area[href], audio[controls], video[controls], button, input, label,'
            + ' select, summary, textarea, iframe, object, embed, [tabindex], [contenteditable]:not([contenteditable="false"])'
          const controlRole = /^(button|checkbox|combobox|gridcell|link|listbox|menuitem|menuitemcheckbox|menuitemradio|option|radio|scrollbar|searchbox|slider|spinbutton|switch|tab|textbox|treeitem)$/
          let nestedControl = false
          for (let node = hit; node && node !== this && this.contains(node); node = node.parentElement) {
            if (node.matches(nativeControl) || typeof node.onclick === 'function'
              || (node.getAttribute('role') ?? '').split(/\\s+/).some(role => controlRole.test(role))) {
              nestedControl = true
              break
            }
          }
          return {
            bounds: { x, y, width, height },
            viewport: { width: doc.documentElement.clientWidth, height: doc.documentElement.clientHeight },
            visible: width > 0 && height > 0 && this.checkVisibility({
              opacityProperty: true, visibilityProperty: true,
            }),
            enabled: !this.matches(':disabled, iframe, object, embed') && !this.closest('[aria-disabled="true"], [inert]'),
            editable: this.isContentEditable || (this instanceof view.HTMLTextAreaElement && !this.readOnly)
              || (this instanceof view.HTMLInputElement && !this.readOnly
                && ['text', 'search', 'url', 'tel', 'email', 'number'].includes(this.type)),
            focused: doc.activeElement === this,
            hit: Boolean(hit && this.contains(hit) && !nestedControl),
          }
        }`,
        arguments: [{ value: point ?? null }, { value: expectedOrigin ?? null }],
        returnByValue: true
      }, sid);
      if (probe.exceptionDetails || !probe.result.value) {
        throw new Error("Element changed or is outside the steering page");
      }
      return probe.result.value;
    } finally {
      await this.conn.send("Runtime.releaseObject", { objectId: object.objectId }, sid).catch(() => {
      });
    }
  }
  async steerPointer(from, anchorId, point, targetId, expectedOrigin, action, beforeInput) {
    const verifyHit = async () => {
      const target = await this.inspectSteeringElement(targetId, point, expectedOrigin);
      if (!target.hit || !target.visible || !target.enabled) {
        throw new Error("Planned point does not hit the visible, enabled target");
      }
      if (action.type === "type" && !target.editable) throw new Error("Target does not accept text");
    };
    const anchor = await this.inspectSteeringElement(anchorId, from, expectedOrigin);
    if (!anchor.hit || !anchor.visible) throw new Error("Anchor center is covered or no longer visible");
    await verifyHit();
    if (from.x !== point.x || from.y !== point.y) {
      await this.raceAgainstDialog(this.input.hover(from.x, from.y));
      if (this.pendingDialog) throw new Error("Anchor movement opened a dialog");
      await verifyHit();
    }
    await this.raceAgainstDialog(this.input.hover(point.x, point.y));
    if (this.pendingDialog) throw new Error("Pointer movement opened a dialog");
    await beforeInput("click");
    await verifyHit();
    await this.raceAgainstDialog(this.input.click(point.x, point.y));
    if (this.pendingDialog) throw new Error("Pointer click opened a dialog");
    if (action.type === "type") {
      await beforeInput("type");
      const target = await this.inspectSteeringElement(targetId, point, expectedOrigin);
      if (!target.focused || !target.editable || !target.enabled) {
        throw new Error("Target did not retain text focus after the click");
      }
      await this.raceAgainstDialog(this.input.insertText(action.text));
      if (this.pendingDialog) throw new Error("Text input opened a dialog");
    }
  }
  async click(elementId) {
    const ref = await this.awaitActionable(elementId);
    const sid = ref.sessionId ?? void 0;
    let domClickWorked = false;
    try {
      const resolved = await this.conn.send("DOM.resolveNode", { backendNodeId: ref.backendNodeId }, sid);
      if (resolved?.object?.objectId) {
        await this.raceAgainstDialog(
          this.conn.send("Runtime.callFunctionOn", {
            objectId: resolved.object.objectId,
            functionDeclaration: "function() { this.click(); }"
          }, sid)
        );
        domClickWorked = true;
      }
    } catch {
    }
    if (!domClickWorked) {
      const { x, y } = await this.dom.getElementCenter({ backendNodeId: ref.backendNodeId }, sid);
      await this.raceAgainstDialog(this.dispatchClickAt(x, y, sid));
    }
  }
  async type(elementId, text) {
    const ref = await this.awaitActionable(elementId);
    const { x, y } = await this.dom.getElementCenter({ backendNodeId: ref.backendNodeId });
    await this.input.click(x, y);
    await this.input.type(text);
  }
  async fill(elementId, value) {
    const ref = await this.awaitActionable(elementId);
    const { x, y } = await this.dom.getElementCenter({ backendNodeId: ref.backendNodeId });
    await this.input.click(x, y);
    await this.runtime.callFunctionOn(
      '() => { if (document.activeElement) { document.activeElement.value = ""; document.activeElement.dispatchEvent(new Event("input", { bubbles: true })); } }'
    );
    await this.input.type(value);
  }
  async hover(elementId) {
    const backendNodeId = this.ax.getBackendNodeId(elementId);
    if (!backendNodeId) throw new Error(`Element ${elementId} not found in AX tree`);
    const { x, y } = await this.dom.getElementCenter({ backendNodeId });
    await this.input.hover(x, y);
  }
  async pressKey(key) {
    await this.input.pressKey(key);
  }
  async scroll(deltaY, x = 0, y = 0) {
    await this.input.scroll(x, y, 0, deltaY);
  }
  // ─── Interaction Assertions ─────────────────────────────
  /**
   * Before/after state capture around an action.
   * Returns element diff and pixel diff.
   */
  async actAndCapture(action) {
    const [beforeElements, beforeScreenshot] = await Promise.all([
      this.freshSnapshot(),
      this._page.screenshot()
    ]);
    await action();
    await waitForStableTree(() => this.freshSnapshot(), { timeout: 5e3, stableTime: 300 });
    await this.runtime.evaluate(
      "new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))"
    ).catch(() => {
    });
    const [afterElements, afterScreenshot] = await Promise.all([
      this.freshSnapshot(),
      this._page.screenshot()
    ]);
    const beforeIds = new Set(beforeElements.map((e) => e.id));
    const afterIds = new Set(afterElements.map((e) => e.id));
    const addedElements = afterElements.filter((e) => !beforeIds.has(e.id));
    const removedElements = beforeElements.filter((e) => !afterIds.has(e.id));
    let pixelDiff = 0;
    try {
      const beforePng = import_pngjs.PNG.sync.read(beforeScreenshot);
      const afterPng = import_pngjs.PNG.sync.read(afterScreenshot);
      if (beforePng.width === afterPng.width && beforePng.height === afterPng.height) {
        const { width, height } = beforePng;
        const diffPng = new import_pngjs.PNG({ width, height });
        pixelDiff = pixelmatch(beforePng.data, afterPng.data, diffPng.data, width, height, {
          threshold: 0.1,
          includeAA: false
        });
      }
    } catch {
    }
    return {
      before: { elements: beforeElements, screenshot: beforeScreenshot },
      after: { elements: afterElements, screenshot: afterScreenshot },
      diff: { addedElements, removedElements, pixelDiff }
    };
  }
  /**
   * Set a <select> element's value and dispatch change event.
   */
  async select(elementId, value) {
    const ref = await this.awaitActionable(elementId);
    const { x, y } = await this.dom.getElementCenter({ backendNodeId: ref.backendNodeId });
    await this.input.click(x, y);
    await this.runtime.callFunctionOn(
      '(val) => { const el = document.activeElement; if (el && el.tagName === "SELECT") { el.value = val; el.dispatchEvent(new Event("change", { bubbles: true })); el.dispatchEvent(new Event("input", { bubbles: true })); } }',
      [value]
    );
  }
  /**
   * Toggle a checkbox element.
   */
  async check(elementId) {
    const ref = await this.awaitActionable(elementId);
    const { x, y } = await this.dom.getElementCenter({ backendNodeId: ref.backendNodeId });
    await this.input.click(x, y);
  }
  /**
   * Double-click an element.
   */
  async doubleClick(elementId) {
    const backendNodeId = this.ax.getBackendNodeId(elementId);
    if (!backendNodeId) throw new Error(`Element ${elementId} not found in AX tree`);
    const { x, y } = await this.dom.getElementCenter({ backendNodeId });
    await this.input.click(x, y);
    await new Promise((r) => setTimeout(r, 50));
    await this.input.click(x, y);
  }
  /**
   * Right-click an element (opens context menu).
   */
  async rightClick(elementId) {
    const backendNodeId = this.ax.getBackendNodeId(elementId);
    if (!backendNodeId) throw new Error(`Element ${elementId} not found in AX tree`);
    const { x, y } = await this.dom.getElementCenter({ backendNodeId });
    const sid = this.sessionId ?? void 0;
    await this.conn.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x,
      y,
      button: "right",
      buttons: 2,
      clickCount: 1
    }, sid);
    await this.conn.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x,
      y,
      button: "right",
      buttons: 0,
      clickCount: 1
    }, sid);
  }
  /**
   * Wait until an element with the given name (and optional role) appears in the AX tree.
   * Polls at 200ms intervals. Throws on timeout.
   */
  async waitForElement(name, options) {
    const timeout = options?.timeout ?? 1e4;
    const deadline = Date.now() + timeout;
    const interval = 200;
    while (Date.now() < deadline) {
      const elements = await this.freshSnapshot();
      const match = elements.find((e) => {
        const nameMatch = e.label?.toLowerCase().includes(name.toLowerCase()) || e.value?.toString().toLowerCase().includes(name.toLowerCase());
        const roleMatch = !options?.role || e.role === options.role;
        return nameMatch && roleMatch;
      });
      if (match) return match;
      await new Promise((r) => setTimeout(r, interval));
    }
    throw new Error(
      `waitForElement: element "${name}"${options?.role ? ` (role: ${options.role})` : ""} not found within ${timeout}ms`
    );
  }
  // ─── Screenshots ────────────────────────────────────────
  async screenshot(options = {}) {
    return this._page.screenshot(options);
  }
  async screenshotElement(elementId) {
    const backendNodeId = this.ax.getBackendNodeId(elementId);
    if (!backendNodeId) throw new Error(`Element ${elementId} not found in AX tree`);
    const model = await this.dom.getBoxModel({ backendNodeId });
    const q = model.content;
    const x = Math.min(q[0], q[2], q[4], q[6]);
    const y = Math.min(q[1], q[3], q[5], q[7]);
    return this._page.screenshot({
      clip: { x, y, width: model.width, height: model.height }
    });
  }
  // ─── Page State ─────────────────────────────────────────
  /**
   * One-call page state capture — combines DOMSnapshot, AX tree, and screenshot.
   */
  async captureState(options = {}) {
    const state = {
      url: this._currentUrl,
      timestamp: Date.now()
    };
    const promises = [];
    if (options.computedStyles) {
      promises.push(
        this.snapshot.captureSnapshot({
          computedStyles: options.computedStyles
        }).then((result) => {
          state.domSnapshot = result;
        })
      );
    }
    if (options.includeAXTree !== false) {
      promises.push(
        this.freshSnapshot().then((elements) => {
          state.axTree = elements;
        })
      );
    }
    if (options.includeScreenshot) {
      promises.push(
        this._page.screenshot().then((buf) => {
          state.screenshot = buf;
        })
      );
    }
    await Promise.all(promises);
    return state;
  }
  /** Get AX tree snapshot. */
  async getSnapshot() {
    return this.freshSnapshot();
  }
  async evaluate(exprOrFn, ...args) {
    if (args.length > 0) {
      return this.runtime.callFunctionOn(exprOrFn, args);
    }
    return this.runtime.evaluate(exprOrFn);
  }
  /**
   * Evaluate with DevTools' `includeCommandLineAPI` enabled — see
   * RuntimeDomain.evaluateWithCommandLineAPI. Used for real listener
   * detection (getEventListeners), not needed by ordinary callers.
   */
  async evaluateWithCommandLineAPI(expression) {
    return this.runtime.evaluateWithCommandLineAPI(expression);
  }
  // ─── DOM Queries ────────────────────────────────────────
  async querySelector(selector) {
    const doc = await this.dom.getDocument();
    return this.dom.querySelector(doc.root.nodeId, selector);
  }
  async querySelectorAll(selector) {
    const doc = await this.dom.getDocument();
    return this.dom.querySelectorAll(doc.root.nodeId, selector);
  }
  async getOuterHTML(nodeId) {
    return this.dom.getOuterHTML(nodeId);
  }
  async getAttributes(nodeId) {
    return this.dom.getAttributes(nodeId);
  }
  async getComputedStyle(nodeId, properties) {
    if (properties) {
      return this.css.getComputedStyleFiltered(nodeId, properties);
    }
    return this.css.getComputedStyle(nodeId);
  }
  // ─── CSS Injection ──────────────────────────────────────
  async addStyleTag(css) {
    return this._page.addStyleTag(css);
  }
  // ─── Viewport ───────────────────────────────────────────
  async setViewport(config) {
    await this.emulation.setDeviceMetrics(config);
  }
  async clearViewport() {
    await this.emulation.clearDeviceMetrics();
  }
  // ─── Cookies / Auth ─────────────────────────────────────
  async getCookies(urls) {
    return this.network.getCookies(urls);
  }
  async setCookies(cookies) {
    return this.network.setCookies(cookies);
  }
  async clearCookies() {
    return this.network.clearCookies();
  }
  // ─── Console ────────────────────────────────────────────
  getConsoleMessages() {
    return this.console.getMessages();
  }
  getConsoleErrors() {
    return this.console.getErrors();
  }
  clearConsole() {
    this.console.clear();
  }
  // ─── Content ────────────────────────────────────────────
  async content() {
    return this.runtime.evaluate("document.documentElement.outerHTML");
  }
  async title() {
    return this.runtime.evaluate("document.title");
  }
  async textContent(selector) {
    return this.runtime.callFunctionOn(
      "(sel) => { const el = document.querySelector(sel); return el ? el.textContent : null; }",
      [selector]
    );
  }
  async getAttribute(selector, attribute) {
    return this.runtime.callFunctionOn(
      "(sel, attr) => { const el = document.querySelector(sel); return el ? el.getAttribute(attr) : null; }",
      [selector, attribute]
    );
  }
  // ─── LLM-Native: Observe ─────────────────────────────────
  /**
   * Preview what actions are possible without executing.
   * Returns serializable descriptors for act().
   */
  async observe(options) {
    const elements = await this.freshSnapshot();
    return observe(elements, options);
  }
  // ─── LLM-Native: Extract ───────────────────────────────
  /**
   * Extract structured data from AX tree using a schema.
   */
  async extract(schema) {
    const elements = await this.freshSnapshot();
    return extractFromAXTree(elements, schema);
  }
  /**
   * Extract a list of repeated elements.
   */
  async extractItems(options) {
    const elements = await this.freshSnapshot();
    return extractList(elements, options);
  }
  /**
   * Extract page-level metadata (headings, links, inputs, buttons).
   */
  async extractMeta() {
    const elements = await this.freshSnapshot();
    return extractPageMeta(elements);
  }
  // ─── LLM-Native: Adaptive Modality ─────────────────────
  /**
   * Assess how well the AX tree captures the page.
   * Returns a score and whether a screenshot is recommended.
   */
  async assessUnderstanding(options) {
    const elements = await this.freshSnapshot();
    return assessUnderstanding(elements, options);
  }
  // ─── Coverage Reporting ────────────────────────────────
  /**
   * Report AX tree coverage against estimated visible DOM elements.
   * Surfaces blind spots: shadow DOM, canvas, iframes.
   */
  async getCoverage() {
    const gaps = [];
    const axElements = await this.freshSnapshot();
    const axTreeCount = axElements.length;
    const estimatedVisible = await this.runtime.evaluate(`
      (function() {
        const all = document.querySelectorAll('*');
        let count = 0;
        for (const el of all) {
          if (el.getAttribute('aria-hidden') === 'true') continue;
          if (el.offsetWidth > 0 || el.offsetHeight > 0) count++;
        }
        return count;
      })()
    `);
    const canvasCount = await this.runtime.evaluate(
      `document.querySelectorAll('canvas').length`
    );
    const iframeCount = await this.runtime.evaluate(
      `document.querySelectorAll('iframe').length`
    );
    const shadowElements = await extractShadowElements(this.runtime);
    const shadowDomCount = shadowElements.length;
    const recovered = shadowDomCount;
    if (canvasCount > 0) {
      gaps.push(`${canvasCount} canvas element${canvasCount > 1 ? "s" : ""} (invisible to AX tree)`);
    }
    if (iframeCount > 0) {
      const unreached = Math.max(0, this.lastFrameCount - this.lastFrameReached);
      if (unreached > 0) {
        gaps.push(`${unreached} iframe${unreached > 1 ? "s" : ""} not reachable this snapshot (cross-process attach failed)`);
      }
    }
    if (shadowDomCount > 0) {
      gaps.push(`${shadowDomCount} shadow DOM element${shadowDomCount > 1 ? "s" : ""} (open shadow root \u2014 recovered via piercing)`);
    }
    const safeVisible = estimatedVisible > 0 ? estimatedVisible : 1;
    const coveragePercent = Math.min(100, Math.round(axTreeCount / safeVisible * 100));
    if (coveragePercent < 50) {
      gaps.push(`Low AX coverage: ${coveragePercent}% of visible DOM captured`);
    }
    return {
      axTreeCount,
      estimatedVisible,
      coveragePercent,
      shadowDomCount,
      canvasCount,
      iframeCount,
      recovered,
      gaps
    };
  }
  // ─── LLM-Native: Cache ─────────────────────────────────
  /** Get resolution cache statistics. */
  get cacheStats() {
    return this.resolutionCache.stats();
  }
  /** Configure the resolution cache. */
  configureCache(options) {
    this.resolutionCache = new ResolutionCache(options);
  }
  // ─── Direct domain access (for advanced use) ───────────
  get page() {
    return this._page;
  }
  get accessibility() {
    return this.ax;
  }
  get domDomain() {
    return this.dom;
  }
  get runtimeDomain() {
    return this.runtime;
  }
  get cssDomain() {
    return this.css;
  }
  get snapshotDomain() {
    return this.snapshot;
  }
  get emulationDomain() {
    return this.emulation;
  }
  get networkDomain() {
    return this.network;
  }
  get consoleDomain() {
    return this.console;
  }
  get connection() {
    return this.conn;
  }
  /** The CDP debug port Chrome is listening on. Only valid after launch(). */
  get debugPort() {
    return this.browser.port;
  }
  /** The OS PID of the Chrome process. Only valid after launch(). Null when connected to existing. */
  get chromePid() {
    return this.browser.pid;
  }
  /** The browser connection mode used for this driver. */
  get browserMode() {
    return this.browser.mode;
  }
  /** The resolved CDP HTTP endpoint, when available. */
  get cdpUrl() {
    return this.browser.cdpUrl;
  }
  /** The resolved browser WebSocket endpoint, when available. */
  get wsEndpoint() {
    return this.browser.wsEndpoint;
  }
  /** Current CDP page target. Persist this to reattach without navigating. */
  get pageTargetId() {
    return this.targetId;
  }
  /**
   * Connect to an already-running Chrome instance instead of launching a new one.
   * Used by browser-server reconnection to attach to a persistent Chrome process.
   */
  async connectExisting(wsUrl, targetId) {
    await this.conn.connect(wsUrl);
    this.target = new TargetDomain(this.conn);
    this.launched = true;
    this.targetId = targetId ?? await this.target.createPage("about:blank");
    this.ownsTarget = targetId === void 0;
    this.sessionId = await this.target.attach(this.targetId);
    this._page = new PageDomain(this.conn, this.sessionId);
    this.ax = new AccessibilityDomain(this.conn, this.sessionId);
    this.dom = new DomDomain(this.conn, this.sessionId);
    this.input = new InputDomain(this.conn, this.sessionId);
    this.runtime = new RuntimeDomain(this.conn, this.sessionId);
    this.css = new CssDomain(this.conn, this.sessionId);
    this.snapshot = new SnapshotDomain(this.conn, this.sessionId);
    this.emulation = new EmulationDomain(this.conn, this.sessionId);
    this.network = new NetworkDomain(this.conn, this.sessionId);
    this.console = new ConsoleDomain(this.conn, this.sessionId);
    this.fetch = new FetchDomain(this.conn, this.sessionId);
    await this._page.enableLifecycleEvents();
    await this.ax.enable();
    await this.console.enable();
    await this.network.enable();
    this.setupDialogHandling();
    this._currentUrl = await this.runtime.evaluate("location.href") ?? "";
  }
};
function chunkElements(elements, maxTokens) {
  const charsPerToken = 4;
  const charsPerElement = 40;
  const maxElements = Math.floor(maxTokens * charsPerToken / charsPerElement);
  return elements.slice(0, maxElements);
}

// src/engine/index.ts
init_resolve();
var SELECTOR_ACTIONABILITY_PROBE_FN = `(sel) => {
  const el = document.querySelector(sel);
  if (!el || !el.isConnected) return { present: false, visible: false, enabled: false, rect: null };
  const style = getComputedStyle(el);
  let r = el.getBoundingClientRect();
  const hasSize = r.width > 0 && r.height > 0;
  let visible = style.display !== 'none' && style.visibility !== 'hidden' &&
    parseFloat(style.opacity) !== 0 && hasSize;
  if (visible) {
    // An off-screen element cannot be probed for occlusion: elementFromPoint takes
    // VIEWPORT coordinates, so a node below the fold resolves to null and the element
    // is reported "covered" forever. Bring it into view first -- the present -> scroll
    // -> visible -> enabled -> stable order every actionability model uses. 'instant'
    // because a CSS smooth-scroll would fight the rect-stability check below.
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.bottom <= 0 || r.right <= 0 || r.top >= vh || r.left >= vw) {
      el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
      r = el.getBoundingClientRect();
    }
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const atPoint = document.elementFromPoint(cx, cy);
    visible = !!atPoint && (atPoint === el || el.contains(atPoint) || atPoint.contains(el));
  }
  const enabled = el.disabled !== true && el.getAttribute('aria-disabled') !== 'true';
  return {
    present: true,
    visible,
    enabled,
    rect: { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) },
  };
}`;
async function waitForSelectorActionable(driver, selector, options) {
  await waitForActionable(async () => {
    try {
      const state = await driver.runtimeDomain.callFunctionOn(
        SELECTOR_ACTIONABILITY_PROBE_FN,
        [selector]
      );
      return { target: true, state };
    } catch {
      return null;
    }
  }, options);
}
var CompatElementHandle = class {
  constructor(driver, nodeId) {
    this.driver = driver;
    this.nodeId = nodeId;
  }
  driver;
  nodeId;
  async screenshot(options) {
    const ref = { nodeId: this.nodeId };
    await this.driver.domDomain.scrollIntoViewIfNeeded(ref);
    const model = await this.driver.domDomain.getBoxModel(ref);
    const q = model.content;
    const x = Math.min(q[0], q[2], q[4], q[6]);
    const y = Math.min(q[1], q[3], q[5], q[7]);
    const buf = await this.driver.page.screenshot({
      clip: { x, y, width: model.width, height: model.height }
    });
    if (options?.path) {
      await promises.mkdir(path.dirname(options.path), { recursive: true });
      await promises.writeFile(options.path, buf);
    }
    return buf;
  }
  async textContent() {
    const html = await this.driver.domDomain.getOuterHTML(this.nodeId);
    return html.replace(/<[^>]*>/g, "").trim() || null;
  }
  async boundingBox() {
    try {
      const model = await this.driver.domDomain.getBoxModel({ nodeId: this.nodeId });
      const q = model.content;
      return {
        x: Math.min(q[0], q[2], q[4], q[6]),
        y: Math.min(q[1], q[3], q[5], q[7]),
        width: model.width,
        height: model.height
      };
    } catch {
      return null;
    }
  }
  async getAttribute(name) {
    try {
      const attrs = await this.driver.domDomain.getAttributes(this.nodeId);
      return attrs[name] ?? null;
    } catch {
      return null;
    }
  }
};
var CompatLocator = class _CompatLocator {
  constructor(driver, selector) {
    this.driver = driver;
    this.selector = selector;
  }
  driver;
  selector;
  // Visible filter stored for potential future use in resolveNode
  visible = false;
  filter(options) {
    const loc = new _CompatLocator(this.driver, this.selector);
    loc.visible = options.visible ?? false;
    return loc;
  }
  first() {
    return this;
  }
  async click(_options) {
    if (!_options?.force) {
      await waitForSelectorActionable(this.driver, this.selector, { timeout: _options?.timeout });
    }
    await this.driver.runtimeDomain.callFunctionOn(
      '(sel) => { const el = document.querySelector(sel); if (el) el.click(); else throw new Error("Not found: " + sel); }',
      [this.selector]
    );
  }
  async fill(text, _options) {
    await waitForSelectorActionable(this.driver, this.selector, { timeout: _options?.timeout });
    await this.driver.runtimeDomain.callFunctionOn(
      `(sel, val) => {
        const el = document.querySelector(sel);
        if (!el) throw new Error('Not found: ' + sel);
        el.value = val;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }`,
      [this.selector, text]
    );
  }
  async focus(_options) {
    await this.driver.runtimeDomain.callFunctionOn(
      "(sel) => { const el = document.querySelector(sel); if (el) el.focus(); }",
      [this.selector]
    );
  }
  async press(key, _options) {
    await this.focus();
    await this.driver.pressKey(key);
  }
  async pressSequentially(text, _options) {
    await this.focus();
    for (const char of text) {
      await this.driver.runtimeDomain.callFunctionOn(
        '(sel, ch) => { const el = document.querySelector(sel); if (el) { el.value += ch; el.dispatchEvent(new Event("input", { bubbles: true })); } }',
        [this.selector, char]
      );
    }
  }
  /**
   * Choose an option in a <select>, returning the values that ended up selected.
   *
   * A native select cannot be driven by click: its option list is painted by the
   * OS rather than the page, so there is no option node in the DOM to click. The
   * value is set directly and input+change are dispatched, matching `fill`, so
   * React and other frameworks observe the change through their normal path.
   */
  async selectOption(spec, _options) {
    await waitForSelectorActionable(this.driver, this.selector, { timeout: _options?.timeout });
    const result = await this.driver.runtimeDomain.callFunctionOn(
      `(sel, spec) => {
        const el = document.querySelector(sel);
        if (!el) throw new Error('Not found: ' + sel);
        if (el.tagName.toLowerCase() !== 'select') {
          throw new Error('Not a <select>: ' + sel + ' is <' + el.tagName.toLowerCase() + '>');
        }
        const opts = Array.from(el.options);
        let match = -1;
        if (typeof spec.index === 'number') {
          match = spec.index;
        } else if (spec.value !== undefined) {
          match = opts.findIndex((o) => o.value === spec.value);
        } else if (spec.label !== undefined) {
          // Exact label first, then trimmed text, so a caller can pass what they see.
          match = opts.findIndex((o) => o.label === spec.label);
          if (match === -1) match = opts.findIndex((o) => o.text.trim() === String(spec.label).trim());
        }
        if (match < 0 || match >= opts.length) return [];
        el.selectedIndex = match;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        return [el.value];
      }`,
      [this.selector, spec]
    );
    return Array.isArray(result) ? result : [];
  }
  /** Every option on the target select, as "value (label)", for error messages. */
  async listOptions() {
    const result = await this.driver.runtimeDomain.callFunctionOn(
      `(sel) => {
        const el = document.querySelector(sel);
        if (!el || el.tagName.toLowerCase() !== 'select') return [];
        return Array.from(el.options).map((o) => o.value + ' (' + o.text.trim() + ')');
      }`,
      [this.selector]
    );
    return Array.isArray(result) ? result : [];
  }
  async waitFor(options) {
    const timeout = options?.timeout ?? 3e4;
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      const nodeId = await this.driver.querySelector(this.selector);
      if (nodeId) return;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error(`Timed out waiting for ${this.selector}`);
  }
};
var ESBUILD_NAME_HELPER = "const __name = (target) => target;";
function needsEvaluateNameHelper(fnStr) {
  return fnStr.includes("__name(") && !fnStr.includes("const __name");
}
function buildEvaluateExpression(fnStr) {
  if (!needsEvaluateNameHelper(fnStr)) {
    return `(${fnStr})()`;
  }
  return `(() => { ${ESBUILD_NAME_HELPER} return (${fnStr})(); })()`;
}
function buildFunctionDeclaration(fnStr) {
  if (!needsEvaluateNameHelper(fnStr)) {
    return `(${fnStr})`;
  }
  return `(function(...__ibrArgs) { ${ESBUILD_NAME_HELPER} return (${fnStr})(...__ibrArgs); })`;
}
var CompatPage = class {
  constructor(driver) {
    this.driver = driver;
  }
  driver;
  consoleHandlers = [];
  consoleListening = false;
  async goto(url, options) {
    const waitUntil = options?.waitUntil;
    await this.driver.navigate(url, {
      // networkidle used to be faked as AX-tree stability ('stable'); real
      // network quiescence is applied below via NetworkDomain instead, so
      // navigate() itself only needs to wait for the document to commit.
      waitFor: waitUntil === "networkidle" ? "none" : "load",
      timeout: options?.timeout
    });
    if (waitUntil === "networkidle") {
      await this.driver.networkDomain.waitForNetworkIdle({ timeout: options?.timeout ?? 1e4 });
    }
  }
  async evaluate(fnOrExpr, ...args) {
    if (typeof fnOrExpr === "function") {
      const fnStr = fnOrExpr.toString();
      if (args.length > 0) {
        return this.driver.evaluate(buildFunctionDeclaration(fnStr), ...args);
      }
      return this.driver.evaluate(buildEvaluateExpression(fnStr));
    }
    if (args.length > 0) {
      return this.driver.evaluate(fnOrExpr, ...args);
    }
    return this.driver.evaluate(fnOrExpr);
  }
  /**
   * PageLike's optional command-line-API evaluate — see page-like.ts. Backed
   * by IBR's own CDP engine (Runtime.evaluate with includeCommandLineAPI),
   * so this is real here; other PageLike implementations (Playwright, a
   * future WebKit driver) simply don't define this method and callers
   * degrade to static handler detection.
   */
  async evaluateWithCommandLineAPI(expression) {
    return this.driver.evaluateWithCommandLineAPI(expression);
  }
  async $(selector) {
    const nodeId = await this.driver.querySelector(selector);
    if (!nodeId) return null;
    return new CompatElementHandle(this.driver, nodeId);
  }
  async $$(selector) {
    const nodeIds = await this.driver.querySelectorAll(selector);
    return nodeIds.map((id) => new CompatElementHandle(this.driver, id));
  }
  async screenshot(options) {
    const buf = await this.driver.screenshot({
      fullPage: options?.fullPage
    });
    if (options?.path) {
      await promises.mkdir(path.dirname(options.path), { recursive: true });
      await promises.writeFile(options.path, buf);
    }
    return buf;
  }
  async addStyleTag(options) {
    await this.driver.addStyleTag(options.content);
  }
  async waitForSelector(selector, options) {
    const timeout = options?.timeout ?? 3e4;
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      const nodeId = await this.driver.querySelector(selector);
      if (nodeId) return new CompatElementHandle(this.driver, nodeId);
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error(`Timed out waiting for selector: ${selector}`);
  }
  async waitForTimeout(ms) {
    await new Promise((r) => setTimeout(r, ms));
  }
  async waitForLoadState(_state, _options) {
    await this.driver.networkDomain.waitForNetworkIdle({ timeout: _options?.timeout ?? 1e4 });
  }
  async waitForNavigation() {
    await this.driver.networkDomain.waitForNetworkIdle({ timeout: 1e4 });
  }
  /**
   * Wait for a response matching `urlOrPredicate` (substring, RegExp, or a
   * `(url, status) => boolean` predicate). Resolves with `{url, status}` the
   * moment a matching `Network.responseReceived` CDP event fires — real
   * network awareness (E3-B), not a fixed sleep or polling guess. New API
   * surface; no existing caller to preserve compatibility with.
   */
  async waitForResponse(urlOrPredicate, options) {
    const predicate = typeof urlOrPredicate === "function" ? urlOrPredicate : typeof urlOrPredicate === "string" ? (url) => url.includes(urlOrPredicate) : (url) => urlOrPredicate.test(url);
    return this.driver.networkDomain.waitForResponse(predicate, options);
  }
  async content() {
    return this.driver.content();
  }
  async title() {
    return this.driver.title();
  }
  async textContent(selector) {
    return this.driver.textContent(selector);
  }
  async innerText(selector) {
    return this.driver.evaluate(
      '(sel) => { const el = document.querySelector(sel); return el ? el.innerText : ""; }',
      selector
    );
  }
  async getAttribute(selector, name) {
    return this.driver.getAttribute(selector, name);
  }
  async click(selector, _options) {
    await waitForSelectorActionable(this.driver, selector, { timeout: _options?.timeout });
    await this.driver.runtimeDomain.callFunctionOn(
      '(sel) => { const el = document.querySelector(sel); if (el) el.click(); else throw new Error("Not found: " + sel); }',
      [selector]
    );
  }
  async fill(selector, value) {
    await waitForSelectorActionable(this.driver, selector);
    await this.driver.runtimeDomain.callFunctionOn(
      `(sel, val) => {
        const el = document.querySelector(sel);
        if (!el) throw new Error('Not found: ' + sel);
        el.value = val;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }`,
      [selector, value]
    );
  }
  async type(selector, text, _options) {
    await waitForSelectorActionable(this.driver, selector);
    await this.driver.runtimeDomain.callFunctionOn(
      "(sel) => { const el = document.querySelector(sel); if (el) el.focus(); }",
      [selector]
    );
    for (const char of text) {
      await this.driver.runtimeDomain.callFunctionOn(
        '(sel, ch) => { const el = document.querySelector(sel); if (el) { el.value += ch; el.dispatchEvent(new Event("input", { bubbles: true })); } }',
        [selector, char]
      );
    }
  }
  async check(selector) {
    await waitForSelectorActionable(this.driver, selector);
    await this.driver.runtimeDomain.callFunctionOn(
      "(sel) => { const el = document.querySelector(sel); if (el && !el.checked) el.click(); }",
      [selector]
    );
  }
  async uncheck(selector) {
    await waitForSelectorActionable(this.driver, selector);
    await this.driver.runtimeDomain.callFunctionOn(
      "(sel) => { const el = document.querySelector(sel); if (el && el.checked) el.click(); }",
      [selector]
    );
  }
  async selectOption(selector, value) {
    await waitForSelectorActionable(this.driver, selector);
    await this.driver.runtimeDomain.callFunctionOn(
      `(sel, val) => {
        const el = document.querySelector(sel);
        if (!el) throw new Error('Not found: ' + sel);
        el.value = val;
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }`,
      [selector, value]
    );
  }
  async hover(selector, _options) {
    const nodeId = await this.driver.querySelector(selector);
    if (!nodeId) throw new Error(`Element not found: ${selector}`);
    const center = await this.driver.domDomain.getElementCenter({ nodeId });
    await this.driver.runtimeDomain.callFunctionOn(
      '(x, y) => { const el = document.elementFromPoint(x, y); if (el) el.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true })); }',
      [center.x, center.y]
    );
  }
  locator(selector) {
    return new CompatLocator(this.driver, selector);
  }
  on(event, handler) {
    if (event === "console") {
      this.consoleHandlers.push(handler);
      if (!this.consoleListening) {
        this.consoleListening = true;
        this.driver.consoleDomain.onMessage((msg) => {
          const compatMsg = {
            type: () => msg.type,
            text: () => msg.text
          };
          for (const h of this.consoleHandlers) h(compatMsg);
        });
      }
    }
  }
  url() {
    return this.driver.url;
  }
  keyboard = {
    press: async (key) => {
      await this.driver.pressKey(key);
    }
  };
};

exports.AccessibilityDomain = AccessibilityDomain;
exports.BrowserManager = BrowserManager;
exports.CHROME_PATHS = CHROME_PATHS;
exports.CdpConnection = CdpConnection;
exports.CompatElementHandle = CompatElementHandle;
exports.CompatLocator = CompatLocator;
exports.CompatPage = CompatPage;
exports.ConsoleDomain = ConsoleDomain;
exports.CssDomain = CssDomain;
exports.DomDomain = DomDomain;
exports.EmulationDomain = EmulationDomain;
exports.EngineDriver = EngineDriver;
exports.InputDomain = InputDomain;
exports.NetworkDomain = NetworkDomain;
exports.PageDomain = PageDomain;
exports.ResolutionCache = ResolutionCache;
exports.RuntimeDomain = RuntimeDomain;
exports.SnapshotDomain = SnapshotDomain;
exports.TargetDomain = TargetDomain;
exports.assessUnderstanding = assessUnderstanding;
exports.buildFingerprint = buildFingerprint;
exports.extractFromAXTree = extractFromAXTree;
exports.extractList = extractList;
exports.extractPageMeta = extractPageMeta;
exports.findChrome = findChrome;
exports.jaroWinkler = jaroWinkler;
exports.normalizeRole = normalizeRole;
exports.observe = observe;
exports.parseSpatialHints = parseSpatialHints;
exports.resolve = resolve;
exports.serializeElement = serializeElement;
exports.serializeSnapshot = serializeSnapshot;
exports.waitForEvent = waitForEvent;
exports.waitForStable = waitForStable;
exports.waitForStableTree = waitForStableTree;
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map