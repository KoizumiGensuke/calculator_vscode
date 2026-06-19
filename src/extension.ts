import * as vscode from 'vscode';
//import * as math from 'mathjs'; // ← これで普通に読み込めるようになります
// import文は削除し、代わりに const ... = require(...) を使います
const math = require('mathjs');

export function activate(context: vscode.ExtensionContext) {

    // async は削除して OK です
    const disposable = vscode.commands.registerCommand('extension.evaluateMath', () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            return;
        }

        const document = editor.document;
        const selection = editor.selection;

        let textToEvaluate = '';
        let insertPosition: vscode.Position;

        // 1. 文字列が選択されている場合
        if (!selection.isEmpty) {
            textToEvaluate = document.getText(selection);
            insertPosition = selection.end;
        } 
        // 2. 選択されていない場合
        else {
            const line = document.lineAt(selection.active.line);
            const textBeforeCursor = line.text.substring(0, selection.active.character);
            insertPosition = selection.active;

            const lastEqualsIndex = textBeforeCursor.lastIndexOf('=');
            if (lastEqualsIndex !== -1) {
                textToEvaluate = textBeforeCursor.substring(lastEqualsIndex + 1);
            } else {
                textToEvaluate = textBeforeCursor;
            }
        }

        try {
            const expr = textToEvaluate.trim();
            if (!expr) {
                return;
            }

            // 【追加機能1】数式内のカンマ (,) をすべて削除してから計算する
            const exprWithoutCommas = expr.replace(/,/g, '');
            const result = math.evaluate(exprWithoutCommas);

            // 【追加機能2】計算結果を文字列化し、整数部分を3桁ごとにカンマ区切りにする
            let resultStr = String(result);
            const parts = resultStr.split('.'); // 整数部分と小数部分に分ける
            // 正規表現で整数部分を3桁区切りにする
            parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            resultStr = parts.join('.'); // 整数部分と小数部分を再結合する

            const output = ` = ${resultStr}`;

            editor.edit(editBuilder => {
                editBuilder.insert(insertPosition, output);
            });

        } catch (error) {
            vscode.window.showErrorMessage(`計算できませんでした: ${textToEvaluate}`);
            console.error(error);
        }
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}