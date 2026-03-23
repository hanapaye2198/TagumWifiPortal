<?php

namespace App\Support;

use App\Models\Voucher;

class VoucherCodeGenerator
{
    private const CHARSET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    public static function generateOne(): string
    {
        $suffix = '';
        for ($i = 0; $i < 6; $i++) {
            $suffix .= self::CHARSET[random_int(0, strlen(self::CHARSET) - 1)];
        }

        return 'WIFI-'.$suffix;
    }

    /**
     * @return list<string>
     */
    public static function generateUniqueBatch(int $quantity): array
    {
        $existing = Voucher::query()->pluck('code')->all();
        $pool = array_flip($existing);
        $codes = [];

        for ($i = 0; $i < $quantity; $i++) {
            for ($attempt = 0; $attempt < 100; $attempt++) {
                $code = self::generateOne();
                if (! isset($pool[$code])) {
                    $pool[$code] = true;
                    $codes[] = $code;
                    break;
                }
            }
            if (count($codes) !== $i + 1) {
                throw new \RuntimeException('Could not generate unique voucher codes');
            }
        }

        return $codes;
    }
}
