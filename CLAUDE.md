# Hán Ngữ – hướng dẫn cho Claude khi nâng cấp app

App học tiếng Trung HSK cho người Việt của chủ kho (giám đốc, đang học HSK 1–4). Có hai bản dùng chung một mã nguồn:

| Bản | Ở đâu | Tệp trang |
|---|---|---|
| Bản trong Claude (có hội thoại AI, giọng Claude, lưu tiến độ theo tài khoản) | Artifact `a3dfe3ab-1707-420f-a8ad-c0b5bbeb6a33` (https://claude.ai/artifact/MEgfpmfJmm3veerbFB7AGz) | `src/index.html` |
| Bản độc lập, cài ra màn hình điện thoại (PWA, chạy offline) | https://zreturnlovez.github.io/han-ngu/ (GitHub Pages, nhánh `main`, thư mục gốc) | `index.html` do `tools/make_site.py` sinh ra |

## Quy trình nâng cấp
1. Chỉ sửa `src/index.html`. Không sửa tay `index.html`, `sw.js`, `manifest.webmanifest`: chúng được sinh lại.
2. Tăng số trong `VERSION` (dạng `YYYY.MM.DD-n`), rồi chạy `python3 tools/make_site.py`. Service worker đổi tên bộ đệm theo VERSION nên app đã cài sẽ tự cập nhật.
3. Thử trang bằng trình duyệt ở khổ điện thoại (375×812), cả hai chế độ: có `window.HN_STANDALONE` (bản độc lập) và không có (bản Claude).
4. Commit và push `main` (dùng `git -c push.negotiate=true push`). Pages tự dựng lại sau 1–2 phút.
5. Cập nhật artifact: gửi `src/index.html` dưới tên `index.html` bằng publish_files, mode `patch` (các tệp dữ liệu giữ nguyên). Nếu đổi tệp dữ liệu thì gửi cả các tệp đó.

## Khác nhau giữa hai bản (biến `SA` trong mã)
- Bản độc lập: không có `window.claude`; nhận giọng nói bằng Web Speech API `zh-CN`; tab Hội thoại mở bản Claude (để AI dùng hạn mức gói Claude, chủ kho không muốn phát sinh phí API); tiến độ lưu localStorage, chuyển qua mã `HN1:` trong Cài đặt → Chuyển tiến độ.
- Bản Claude: capability `db`, `user`, `sample` (modelTier `quick`), `tts`, `dictation`, `ui`.

## Dữ liệu
- `hsk.json`: mỗi dòng `[giản thể, phồn thể, pinyin số, Hán Việt, nghĩa Việt, cấp HSK2.0, cấp HSK3.0, cách đọc khác?]`, sắp theo tần suất.
- `dict0–5.json`: từ điển đầy đủ (CVDICT), cùng dạng 5 trường đầu. `sentences.json`: câu luyện `[cấp, token[], pinyin token[], nghĩa]`. `strokes/sNN.json`: nét chữ Hanzi Writer, chia theo `codePoint % 48`.
- Sửa nghĩa sai: thêm vào `tools/ovr.json` rồi dựng lại dữ liệu. Thêm câu luyện: thêm dòng `cấp|từ cách nhau bằng dấu cách|nghĩa Việt` vào `tools/sentences.txt`.
- Dựng lại dữ liệu: tải `https://raw.githubusercontent.com/ph0ngp/CVDICT/master/CVDICT.u8` thành `/tmp/hn-data/cvdict.u8` và `https://raw.githubusercontent.com/drkameleon/complete-hsk-vocabulary/main/complete.json` thành `/tmp/hn-data/hsk.json`; `cd tools && npm i hanviet-pinyin-words pinyin-pro hanzi-writer-data@2.0.1`; rồi `node tools/build_sentences.mjs && node tools/build_data.mjs`.

## Lưu ý
- Kho công khai: không đưa dữ liệu cá nhân hay khoá API vào đây.
- Giữ ghi công nguồn dữ liệu trong README và màn hình Cài đặt (CVDICT là CC BY-SA 4.0).
- Giao diện: đỏ son `#c62f29`, chữ Hán phông LXGW WenKai, chữ Việt Be Vietnam Pro, ưu tiên điện thoại.
