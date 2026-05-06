/**
 * Google Apps Script (Webアプリ)
 * - contact.html からのPOSTを受け取り、指定Gmailへ内容を転送する
 *
 * デプロイ手順（概要）
 * 1) このファイルをGASプロジェクトに貼り付け
 * 2) スクリプトプロパティに TO_EMAIL を設定（受信したいGmail）
 * 3) [デプロイ] -> [新しいデプロイ] -> [種類: ウェブアプリ]
 *    - 実行ユーザー: 自分
 *    - アクセス: 全員（またはリンクを知っている全員）
 * 4) 発行されたURLを contact.html の GAS_WEB_APP_URL に貼り付け
 */

function doPost(e) {
  try {
    var data = (e && e.parameter) ? e.parameter : {};
    var datas = (e && e.parameters) ? e.parameters : {};

    var name = (data.name || "").trim();
    var email = (data.email || "").trim();
    var budget = (data.budget || "").trim();
    var deadline = (data.deadline || "").trim();
    var details = (data.details || "").trim();
    var consultation = datas.consultation || [];
    var page = (data.page || "").trim();
    var submittedAt = (data.submittedAt || "").trim();

    var allowedConsultations = [
      "コーポレートサイトの新規制作",
      "既存サイトの改善・修正",
      "SEO・MEO対策",
      "その他・まだ決まっていない",
    ];

    var allowedBudgets = [
      "〜10万円",
      "10万円〜30万円",
      "30万円〜50万円",
      "50万円〜100万円",
      "まだ決まっていない・相談したい",
    ];

    // 複数選択の配列を正規化（GASのe.parametersは常に配列になる想定だが念のため）
    if (typeof consultation === "string") consultation = [consultation];
    consultation = (consultation || [])
      .map(function (v) {
        return String(v || "").trim();
      })
      .filter(function (v) {
        return v && allowedConsultations.indexOf(v) !== -1;
      });

    if (budget && allowedBudgets.indexOf(budget) === -1) {
      budget = "";
    }

    if (!name || !email || !budget || !deadline || !consultation.length) {
      return text_("missing_required");
    }

    var toEmail = PropertiesService.getScriptProperties().getProperty("TO_EMAIL");
    if (!toEmail) {
      // スクリプトプロパティ未設定時は実行者へ送る（最低限のフォールバック）
      toEmail = Session.getActiveUser().getEmail();
    }

    var mailSubject = "【お問い合わせ】" + name + "様（" + budget + " / " + deadline + "）";
    var bodyLines = [
      "新しいお問い合わせが届きました。",
      "",
      "■ お名前",
      name,
      "",
      "■ メールアドレス",
      email,
      "",
      "■ ご相談の種類（複数選択可）",
      consultation.join("\n"),
      "",
      "■ ご予算の目安",
      budget,
      "",
      "■ 希望納期",
      deadline,
      "",
      "■ お問い合わせ内容（任意）",
      details || "(未入力)",
      "",
      "■ 送信元ページ",
      page || "(不明)",
      "",
      "■ 送信時刻(ISO)",
      submittedAt || "(不明)",
      "",
    ];

    MailApp.sendEmail({
      to: toEmail,
      replyTo: email,
      subject: mailSubject,
      body: bodyLines.join("\n"),
    });

    return text_("ok");
  } catch (err) {
    return text_("error");
  }
}

function doGet() {
  return text_("ok");
}

function text_(status) {
  // フォームPOST（iframe）用途なので、レスポンスはシンプルなテキストでOK
  return ContentService.createTextOutput(status).setMimeType(ContentService.MimeType.TEXT);
}

